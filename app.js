// ===== CONFIGURAÇÃO MQTT =====

const client = mqtt.connect(
    "wss://fa22f282.ala.us-east-1.emqxsl.com:8084/mqtt",
    {
        username: "esp32_01",
        password: "extra300",
        clean: true,
        reconnectPeriod: 3000,
        connectTimeout: 10000
    }
);

const TOPICO = "Coleta-dados";

// ===== ELEMENTOS =====

const mqttStatus = document.getElementById("mqttStatus");

const temperatura = document.getElementById("temperatura");
const umidade = document.getElementById("umidade");
const rms = document.getElementById("rms");
const peak = document.getElementById("peak");
const peakpeak = document.getElementById("peakpeak");

const tabela = document.getElementById("tabelaHistorico");

// ===== GRÁFICO =====

const chart = echarts.init(document.getElementById("chart"));

let eixoX = [];
let dadosRMS = [];

chart.setOption({

    tooltip:{},

    xAxis:{
        type:"category",
        data:eixoX
    },

    yAxis:{
        type:"value"
    },

    series:[
        {
            data:dadosRMS,
            type:"line",
            smooth:true,
            areaStyle:{}
        }
    ]

});

// ===== MQTT =====

client.on("connect",()=>{

    mqttStatus.innerHTML="● MQTT Online";
    mqttStatus.className="online";

    client.subscribe(TOPICO);

});

client.on("reconnect",()=>{

    mqttStatus.innerHTML="● Reconectando...";
    mqttStatus.className="offline";

});

client.on("offline",()=>{

    mqttStatus.innerHTML="● MQTT Offline";
    mqttStatus.className="offline";

});

client.on("message",(topic,message)=>{

    let dado;

    try{

        dado = JSON.parse(message.toString());

    }catch(e){

        console.log(e);
        return;

    }

    atualizarTela(dado);

});

// ===== TELA =====

function atualizarTela(d){

    temperatura.innerHTML = Number(d.temperatura).toFixed(1)+" °C";
    umidade.innerHTML = Number(d.umidade).toFixed(1)+" %";
    rms.innerHTML = Number(d.rms).toFixed(2);
    peak.innerHTML = Number(d.peak).toFixed(2);
    peakpeak.innerHTML = Number(d.peak_to_peak).toFixed(2);

    adicionarGrafico(d);

    adicionarTabela(d);

}

// ===== GRAFICO =====

function adicionarGrafico(d){

    eixoX.push(new Date().toLocaleTimeString());

    dadosRMS.push(Number(d.rms));

    if(eixoX.length>100){

        eixoX.shift();
        dadosRMS.shift();

    }

    chart.setOption({

        xAxis:{
            data:eixoX
        },

        series:[{

            data:dadosRMS

        }]

    });

}

// ===== HISTÓRICO =====

let historico=[];

function adicionarTabela(d){

    historico.unshift({

        hora:new Date().toLocaleTimeString(),

        temperatura:d.temperatura,

        umidade:d.umidade,

        rms:d.rms,

        peak:d.peak,

        peakpeak:d.peak_to_peak

    });

    if(historico.length>100)
        historico.pop();

    tabela.innerHTML="";

    historico.forEach(item=>{

        tabela.innerHTML +=`

        <tr>

            <td>${item.hora}</td>
            <td>${item.temperatura}</td>
            <td>${item.umidade}</td>
            <td>${item.rms}</td>
            <td>${item.peak}</td>
            <td>${item.peakpeak}</td>

        </tr>

        `;

    });

}

// ===== EXPORTAR CSV =====

document.getElementById("exportarCSV").onclick=()=>{

    let csv="Hora;Temperatura;Umidade;RMS;Peak;PeakPeak\n";

    historico.forEach(i=>{

        csv += `${i.hora};${i.temperatura};${i.umidade};${i.rms};${i.peak};${i.peakpeak}\n`;

    });

    const blob=new Blob([csv],{type:"text/csv"});

    const a=document.createElement("a");

    a.href=URL.createObjectURL(blob);

    a.download="historico.csv";

    a.click();

};