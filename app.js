//==================================================
// CONFIGURAÇÃO MQTT
//==================================================

const BROKER = "wss://fa22f282.ala.us-east-1.emqxsl.com:8084/mqtt";

const TOPICO = "monitorvibracao/dados";

const client = mqtt.connect(BROKER, {
    username: "esp32_01",
    password: "extra300",
    clean: true,
    reconnectPeriod: 3000,
    connectTimeout: 10000
});

//==================================================
// ELEMENTOS
//==================================================

const mqttStatus = document.getElementById("mqttStatus");

const deviceName = document.getElementById("deviceName");

const temperatura = document.getElementById("temperatura");
const umidade = document.getElementById("umidade");
const vibracao = document.getElementById("vibracao");

const eixoX = document.getElementById("eixoX");
const eixoY = document.getElementById("eixoY");
const eixoZ = document.getElementById("eixoZ");

const ip = document.getElementById("ip");
const wifi = document.getElementById("wifi");
const uptime = document.getElementById("uptime");

const historicoTabela = document.getElementById("historico");

//==================================================
// GRÁFICO
//==================================================

const grafico = echarts.init(
    document.getElementById("grafico")
);

let eixoTempo = [];
let dadosVibracao = [];

grafico.setOption({

    animation: false,

    tooltip: {},

    xAxis: {
        type: "category",
        data: eixoTempo
    },

    yAxis: {
        type: "value"
    },

    series: [
        {
            name: "Vibração",
            type: "line",
            smooth: true,
            showSymbol: false,
            areaStyle: {},
            data: dadosVibracao
        }
    ]

});

//==================================================
// MQTT
//==================================================

client.on("connect", () => {

    mqttStatus.innerHTML = "MQTT ONLINE";
    mqttStatus.className = "statusOnline";

    client.subscribe(TOPICO);

});

client.on("offline", () => {

    mqttStatus.innerHTML = "MQTT OFFLINE";
    mqttStatus.className = "statusOffline";

});

client.on("reconnect", () => {

    mqttStatus.innerHTML = "RECONTECTANDO...";
    mqttStatus.className = "statusOffline";

});

client.on("error", (erro) => {

    console.error(erro);

});

client.on("message", (topic, payload) => {

    let dado;

    try {

        dado = JSON.parse(payload.toString());

    }
    catch {

        return;

    }

    atualizarTela(dado);

});

//==================================================
// HISTÓRICO
//==================================================

let historico = [];

//==================================================
// ATUALIZA TELA
//==================================================

function atualizarTela(d) {

    deviceName.innerHTML = d.device;

    temperatura.innerHTML = Number(d.temperatura).toFixed(1);

    umidade.innerHTML = Number(d.umidade).toFixed(1);

    vibracao.innerHTML = Number(d.vibracao).toFixed(2);

    eixoX.innerHTML = Number(d.x).toFixed(2);

    eixoY.innerHTML = Number(d.y).toFixed(2);

    eixoZ.innerHTML = Number(d.z).toFixed(2);

    ip.innerHTML = d.ip;

    wifi.innerHTML = d.wifi + " dBm";

    uptime.innerHTML = converterTempo(d.uptime);

    atualizarGrafico(d);

    atualizarHistorico(d);

}

//==================================================
// GRÁFICO
//==================================================

function atualizarGrafico(d) {

    eixoTempo.push(
        new Date().toLocaleTimeString()
    );

    dadosVibracao.push(
        Number(d.vibracao)
    );

    if (eixoTempo.length > 100) {

        eixoTempo.shift();
        dadosVibracao.shift();

    }

    grafico.setOption({

        xAxis: {
            data: eixoTempo
        },

        series: [{
            data: dadosVibracao
        }]

    });

}

//==================================================
// HISTÓRICO
//==================================================

function atualizarHistorico(d) {

    historico.unshift({

        hora: new Date().toLocaleTimeString(),

        temperatura: d.temperatura,

        umidade: d.umidade,

        vibracao: d.vibracao,

        x: d.x,

        y: d.y,

        z: d.z,

        wifi: d.wifi

    });

    if (historico.length > 100)
        historico.pop();

    historicoTabela.innerHTML = "";

    historico.forEach(item => {

        historicoTabela.innerHTML += `

        <tr>

            <td>${item.hora}</td>
            <td>${Number(item.temperatura).toFixed(1)}</td>
            <td>${Number(item.umidade).toFixed(1)}</td>
            <td>${Number(item.vibracao).toFixed(2)}</td>
            <td>${Number(item.x).toFixed(2)}</td>
            <td>${Number(item.y).toFixed(2)}</td>
            <td>${Number(item.z).toFixed(2)}</td>
            <td>${item.wifi}</td>

        </tr>

        `;

    });

}

//==================================================
// EXPORTAR CSV
//==================================================

document.getElementById("exportarCSV").onclick = () => {

    let csv =
        "Hora;Temperatura;Umidade;Vibracao;X;Y;Z;WiFi\n";

    historico.forEach(item => {

        csv +=
            `${item.hora};` +
            `${item.temperatura};` +
            `${item.umidade};` +
            `${item.vibracao};` +
            `${item.x};` +
            `${item.y};` +
            `${item.z};` +
            `${item.wifi}\n`;

    });

    const blob = new Blob(
        [csv],
        { type: "text/csv" }
    );

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download = "historico.csv";

    a.click();

};

//==================================================
// CONVERTER UPTIME
//==================================================

function converterTempo(ms) {

    let segundos = Math.floor(ms / 1000);

    let horas = Math.floor(segundos / 3600);

    segundos %= 3600;

    let minutos = Math.floor(segundos / 60);

    segundos %= 60;

    return `${horas}h ${minutos}m ${segundos}s`;

}