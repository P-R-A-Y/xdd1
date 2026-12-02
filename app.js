const http = require('http');
const express = require('express');
const { Console } = require('console');
const { exec } = require('child_process');
const fsp = require('fs').promises;
const fs = require('fs');
const path = require('path');
const cookieParser = require('cookie-parser');

const landing_datamine = require('./statics/data/landing_datamine.json');
const sitemap = require('./statics/data/sitemap.json');
const notearray = require('./statics/data/notes.json');
//const noteviews = require('./statics/data/note-views.json');
const devices = require('./statics/data/device_list.json');
const SERVICES = [
    { name: 'pkssmweb.service', label: 'Сайт ПКССМа', port: 3005 },
    { name: 'thugtube.service', label: 'ThugTube сайт', port: 8080 },
    { name: 'thugtubebot.service', label: 'ThugTube бот-менеджер' },
    { name: 'checkerbot.service', label: 'Бот чекер токенов' },
    { name: 'prayxdd.service', label: 'pray-xdd.ru', port: 6130 },
    { name: 'mcserver.service', label: 'Minecraft сервер', port: 25565 },
    { name: 'localdns.service', label: 'Локальный DNS', port: 5353 },
    { name: 'ollama.service', label: 'Ядро LLM' },
    { name: 'sms_server.service', label: 'SMS сервер (ТГ бот)' },
    { name: 'win16.service', label: 'Альтернативный сайт', port: 8016 },
    { name: 'reboot-nightly.service', label: 'Авторестарт (сервис)' },
    { name: 'reboot-nightly.timer', label: 'Авторестарт (таймер)' }
];
let services = null;
const shimmerDevlogs = require('./statics/data/shimmer_devlogs.json');
const shimmerGalery = require('./statics/data/shimmer_galery.json');
let coolSitesArray = require('./statics/data/cool_sites.json')

const app = express();
const port = 6130;
const AUTHCODE = ""; //hidden

app.set('view engine', 'ejs');
app.use(express.static('statics'));
app.use(express.json());
app.use(cookieParser());
//app.use(express.json());



// ========================================================================
// =                             functions                                =
// ========================================================================

const filePath = path.resolve('./statics/data/', 'cool_sites.json');

function reloadData() {
  try {
    const rawData = fs.readFileSync(filePath, 'utf8');
    const newData = JSON.parse(rawData);
    coolSitesArray = newData;
    console.log('Данные успешно перезагружены');
  } catch (error) {
    console.error('Ошибка при перезагрузке данных:', error.message);
  }
}

fs.watch(filePath, (eventType) => {
  if (eventType === 'change') {
    console.log(`Файл ${filePath} изменился, перезагружаем...`);
    reloadData();
  }
});


function getClientIp(req) {
  const ip = req.headers['x-real-ip'] || 
              req.headers['x-forwarded-for']?.split(',')[0] || 
              req.socket.remoteAddress;
  return ip.replace('::ffff:', '');
}

function updateVisitors(ip, req) {
  if (!main_db.todayIPs.map(ipel => ipel.ip).includes(ip) && ip != '192.168.0.1') {
    const lastDate = new Date(main_db.lastUpdate);
    const currentDate = new Date();
    const isNewDay = (
      currentDate.getUTCDate() !== lastDate.getUTCDate() ||
      currentDate.getUTCMonth() !== lastDate.getUTCMonth() ||
      currentDate.getUTCFullYear() !== lastDate.getUTCFullYear()
    );

    if (isNewDay) {
      main_db.totalVisits += main_db.dailyVisits;
      main_db.dailyVisits = 0;
      main_db.todayIPs = []
    }

    main_db.dailyVisits++;
    main_db.lastUpdate = Date.now();

    isDBEdited = true;
    const referrer = req.get('Referer') || "undef";
    main_db.todayIPs.push({
      "ip": ip,
      "alive": false,
      "referer": referrer
    });
  }
}

function isAdmin(req) {
  const token = req.cookies.Auth;
  if (!token) return false;
  if (token === AUTHCODE) return true;
  else return false;
}



// ========================================================================
// =                             json  db                                 =
// ========================================================================

const DB_FILE = path.join(__dirname, 'statics/data/main_db.json');

const DEFAULT_DB = {
  lastUpdate: 0,
  totalVisits: 0,
  dailyVisits: 0,
  todayIPs: []
}

let main_db = { ...DEFAULT_DB };
let isDBEdited = true;

async function loadDb() {
  try {
    const data = await fsp.readFile(DB_FILE, 'utf-8');
    
    main_db = JSON.parse(data);

    for (const key in DEFAULT_DB) {
      if (!(key in main_db)) {
        main_db[key] = DEFAULT_DB[key];
      }
    }
  } catch (err) {
    console.log('ошибка загрузки файла бд. ', err);
    await saveDb();
  }
}

async function saveDb() {
  try {
    if (!isDBEdited) return;
    await fsp.writeFile(DB_FILE, JSON.stringify(main_db, null, 2));
    isDBEdited = false;
  } catch (err) {
    console.error('БД не может сохраниться. ошибка:', err);
  }
}

// ========================================================================
// =                             subpages                                 =
// ========================================================================

app.use((req, res, next) => {
  if (req.method === 'GET') {
    updateVisitors(getClientIp(req), req);
  }
  next();
});

app.post('/counter-endpoint', (req, res) => {
  main_db.todayIPs.forEach(ip => {
    if (ip.ip.includes(getClientIp(req))) ip.alive = true;
  })
  res.sendStatus(200);
})

app.get('/watch/:filename', (req, res) => {
    const filename = req.params.filename;
    const videoPath = path.join(__dirname, 'statics/media/videos', filename);
    
    if (!fs.existsSync(videoPath)) {
      return res.status(404).send(`Видео ${videoPath} не найдено`);
    }
    
    const videoUrl = `/media/videos/${filename}`;
    
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta property="og:title" content="Видео: ${filename}" />
            <meta property="og:type" content="video.other" />
            <meta property="og:url" content="${videoUrl}" />
            <meta property="og:video" content="${videoUrl}" />
            <meta property="og:video:type" content="video/mp4" />
            <meta property="og:video:width" content="1280" />
            <meta property="og:video:height" content="720" />
            <meta name="twitter:card" content="player" />
            <meta name="twitter:player" content="${videoUrl}" />
            <meta name="twitter:player:width" content="1280" />
            <meta name="twitter:player:height" content="720" />
            <title>Видео: ${filename}</title>

            <link rel="stylesheet" href="/styles/prayxdd-global.css">
        </head>
        <body>
            <video controls autoplay>
                <source src="${videoUrl}" type="video/mp4">
                Ваш браузер не поддерживает видео.
            </video>
        </body>
        </html>
    `);
});

app.get('/raxx-redirect', (req, res) => {
  res.status(502).render('raxx-redirect');
});

app.get('/map', (req, res) => {
  res.render('sitemap', { title: 'Sitemap', map: sitemap });
});

app.get('/future', (req, res) => {
  res.render('plans', { title: "Future" });
});

app.get('/system', (req, res) => {
  res.render('system', { title: "System", devices: devices, services: services });
});

app.get('/notebook', (req, res) => {
  res.render('notebook', { title: "Notebook", noteArr: notearray, isAdmin: isAdmin(req) });
});

app.get('/about', (req, res) => {
  res.render('about', { title: "A b o u t m e" });
});

app.get('/shimmer', (req, res) => {
  res.render('shimmer-main', { title: "SHIMMER" });
});

app.get('/axius', (req, res) => {
  res.render('axius', { title: "Axius" });
});

app.get('/misc', (req, res) => {
  res.render('misc-projects', { title: "Trashbox" });
});

app.get('/mcrb', (req, res) => {
  res.render('minecraft-raidbot', { title: "MCRaidBot" });
});

app.get('/music', (req, res) => {
  res.render('ilovemusic', { title: "Music Ring" });
});

app.get('/tokenator', (req, res) => {
  res.render('token-manager-bot', { title: "TokenMGR" });
});

app.get('/shit-posting', (req, res) => {
  res.render('shit-posting', { title: "test" });
});

app.get('/basement', (req, res) => {
  res.render('basement', { title: "Подвал подвальчик ммм X)) о труп деда X+X!", sites: coolSitesArray, isAdmin: isAdmin(req) });
});

const bannedIPs = []

app.post('/admin-6F8A4B6A1C0A9B3A', (req, res) => {
  const passwd = req.body.password;
  const clientIP = getClientIp(req);
  if (bannedIPs.includes(clientIP)) res.status(403).json({ message: "Get out!" });
  if (passwd === '') { // hidden
    res.status(200).json({ message: "Youre in.", code: AUTHCODE });
  } else {
    bannedIPs.push(clientIP);
    res.status(423).json({ message: "Wrooong." });
  } 
})

app.post('/add-note', (req, res) => {
  if (isAdmin(req)) {
    notearray.push(req.body);
    fs.writeFileSync('./statics/data/notes.json', JSON.stringify(notearray, null, 4));
    res.sendStatus(200);
  } else res.status(403).json({ message: "Get out!" });
})

app.post('/add-site-button', (req, res) => {
  if (isAdmin(req)) {
    coolSitesArray.push({
      "site_url": req.body.siteUrl,
      "site_button_url": req.body.buttonUrl
    });
    fs.writeFileSync('./statics/data/cool_sites.json', JSON.stringify(coolSitesArray, null, 4));
    res.sendStatus(200);
  } else res.status(403).json({ message: "Get out!" });
})

app.get('', (req, res) => { // hidden
  res.status(404).render('error-page', { 
    title: "Are you Lost?",
    errorTitle: "404",
    errorDescription: "Нема такой страницы"
  });
  if (isAdmin(req)) {
    setInterval(() => {
      process.exit(0);
    }, 2_000);
  }
});

app.post('note-view', (req, res) => {
    const noteId = req.query.ID;
    const ip = getClientIp(req);
    
    
});

// ========================================================================
// =                             PARTIALS                                 =
// ========================================================================

app.get('/get-shimmer-version-content', (req, res) => {
  const version = req.query.version;
  
  res.render(`partials/shimmer-versions/shimmer_v${version}`, (err, html) => {
    if (err) {
      console.error(err);
      res.status(404).send('Версия не найдена');
    } else {
      res.send(html);
    }
  });
});

app.get('/get-shimmer-devlog-content', (req, res) => {
  res.render('partials/shimmer-versions/shimmer_devlog', { devlogs: shimmerDevlogs });
});

app.get('/get-shimmer-galery-content', (req, res) => {
  res.render('partials/shimmer-versions/shimmer_galery', { galery: shimmerGalery });
});

app.get('/get-notes', (req, res) => {
  res.status(200).json(notearray);
});

aliveBots = [
  { id: 0, core: "unknown", lastPingTime: 0 }, //апофеоз пкссмовской шизы
  { id: 1, core: "unknown", lastPingTime: 0 }, //иван 16 лет реальный пацан
  { id: 2, core: "unknown", lastPingTime: 0 }, //botnet reborn
  { id: 3, core: "unknown", lastPingTime: 0 }, //thugtube admin panel
  { id: 4, core: "unknown", lastPingTime: 0 }, //pxmapfunbot
  { id: 5, core: "unknown", lastPingTime: 0 }, //ppfmultibot
]

app.get('/bot-endpoint', (req, res) => {
  const request = http.request(
    {
      hostname: 'localhost',
      port: 8016,
      path: '/bot-endpoint',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    },
    (proxyRes) => {
      let data = '';
      proxyRes.on('data', chunk => (data += chunk));
      proxyRes.on('end', () => {
        res.status(proxyRes.statusCode).json(JSON.parse(data));
      });
    }
  );

  request.on('error', (err) => {
    console.error('Прокси ошибка:', err);
    res.status(500).json({ error: 'Прокси недоступен' });
  });

  request.end();
});

app.post('/bot-endpoint', (req, res) => {
  try {
      const request = http.request(
        {
          hostname: 'localhost',
          port: 8016,
          path: '/bot-endpoint',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        },
        (proxyRes) => {
          let data = '';
          proxyRes.on('data', chunk => (data += chunk));
          proxyRes.on('end', () => {
            res.status(proxyRes.statusCode).json({'data': data});
          });
        }
      );
    
      // Отправляем тело запроса
      const body = JSON.stringify(req.body);
      request.write(body);
      request.end();
    
      request.on('error', (err) => {
        console.error('Прокси ошибка:', err);
        res.status(500).json({ error: 'Прокси недоступен' });
      });
  } catch (err) {
      console.log(err);
  }
});


// ========================================================================
// =                          3lvl domain page                            =
// ========================================================================

const isIPAddress = (host) => { return /^(?:\d{1,3}\.){3}\d{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(host); };
app.all('*', (req, res) => {
  const host = req.headers.host;
  const reqpath = req.path;
  const ip   = getClientIp(req);

  console.log(host);

  updateVisitors(ip, req);

  
  
  if (host === 'xdd1.pray-xdd.ru' || host === 'www.xdd1.pray-xdd.ru' || host === 'xdd1.pray-xdd.xyz' || host === 'www.xdd1.pray-xdd.xyz') {
    if (!/^\/+$/.test(reqpath)) {
      res.status(404).render('error-page', { 
        title: "Are you Lost?",   
        errorTitle: "404", 
        errorDescription: "Нема такой страницы" 
      });
      return;
    }

    const adminka = isAdmin(req);

    let stringTotalVisits = main_db.totalVisits.toString();
    stringTotalVisits = '0'.repeat(7 - stringTotalVisits.length) + stringTotalVisits;

    let stringAliveVisits = main_db.todayIPs.filter(ipel => ipel.alive).map(ipel => ipel.alive).length.toString();
    stringAliveVisits = '0'.repeat(7 - stringAliveVisits.length) + stringAliveVisits;

    let stringTodayIPs = main_db.dailyVisits.toString();
    stringTodayIPs = '0'.repeat(7 - stringTodayIPs.length) + stringTodayIPs;

    res.render('prayxdd-landing', {
      projects: landing_datamine.projects,
      title: "Landing",
      totalVisits: stringTotalVisits,
      AliveTodayVisits: adminka ? stringAliveVisits : "no",
      TodayVisits: stringTodayIPs,
      webrings: landing_datamine.webrings
    });
  } else if (host.includes('fallback.pray-xdd')) {
    res.render('pkssm-raidlink')
  } else if (host.includes('pkssm.pray-xdd')) {
    res.render('pkssm-raidlink');
  } else if (host.includes('gbshop-mef.pray-xdd')) {
    res.render('euphoria-pkssm')
  } else if (host.includes('shimmer.pray-xdd')) {
    res.render('shimmer-main', { title: "SHIMMER" });
  } else if (host.includes('axius.pray-xdd')) {
    res.render('axius', { title: "Axius" });
  } else if (host.includes('misc.pray-xdd')) {
    res.render('misc-projects', { title: "Trashbox" });
  } else if (host.includes('mcrb.pray-xdd')) {
    res.render('minecraft-raidbot', { title: "MCRaidBot" });
  } else if (host.includes('tokenator.pray-xdd')) {
    res.render('token-manager-bot', { title: "TokenMGR" });
  } else if (host.includes('bsdopedia.pray-xdd')) {
    if (reqpath === '/route') {
      try {
        const bsdopediaDir = path.join(__dirname, 'views', 'bsdopedia');
        const files = fs.readdirSync(bsdopediaDir);
       
        const pages = files
          .filter(file => file.endsWith('.ejs'))
          .map(file => ({
            name: file.replace('.ejs', ''),
            file: file
          }));
        
        res.render('bsdopedia/route', {
          pages: pages 
        });
        
      } catch (err) {
        console.error('Error reading bsdopedia dir:', err);
        res.status(500).render('error-page', { 
          title: 'Error',
          errorTitle: '500',
          errorDescription: 'Не удалось загрузить список страниц'
        });
      }
    } else {
        res.render(`bsdopedia${reqpath}`);
    }
  } else if (isIPAddress(host)) {
    res.status(404).render('error-page', { title: "Illegal activity", errorTitle: "WoW", errorDescription: "Не, ну переходы прям по айпи это вершина дикости чел" });
  } else {
    res.status(404).render('error-page', { title: "Are you Lost?", errorTitle: "404", errorDescription: "Возможно страница еще в разработке" });
  }
});




// ========================================================================
// =                           network scanner                            =
// ========================================================================

async function getServicesStatus() {
  const promises = SERVICES.map(service => {
    return new Promise((resolve) => {
      exec(`systemctl is-active ${service.name}`, (error, stdout) => {
        const isActive = stdout.trim() === 'active';
        
        exec(`systemctl show ${service.name} --property=ActiveState,SubState,LoadState`, (err, showOutput) => {
          const data = {
            ...service,
            status: isActive ? 'OK' : 'DEAD',
            activeState: 'unknown',
            subState: 'unknown',
            loadState: 'unknown'
          };
          
          if (showOutput) {
            const lines = showOutput.split('\n');
            lines.forEach(line => {
                const [key, value] = line.split('=');
                if (key === 'ActiveState') data.activeState = value;
                if (key === 'SubState') data.subState = value;
                if (key === 'LoadState') data.loadState = value;
            });
          }
          
          resolve(data);
        });
      });
    });
  });
  
  return Promise.all(promises);
}

async function scanNetwork() {
  output = {
    "devices": [],
    "error": false
  };
  try {
    const response = await fetch("", { // hidden
        "credentials": "omit",
        "headers": {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:139.0) Gecko/20100101 Firefox/139.0",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "ru-RU,ru;q=0.8,en-US;q=0.5,en;q=0.3",
            "Upgrade-Insecure-Requests": "1",
            "Sec-GPC": "1",
            "Content-Type": "application/json",
            "Priority": "u=0, i",
            "Pragma": "no-cache",
            "Cache-Control": "no-cache"
        },
        "body": `
          [
            {
              "show": {
                "ip": {
                  "hotspot": {}
                }
              }
            }
          ]
        `,
        "method": "POST",
        "mode": "cors"
    });
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const json = await response.json();
    json[0].show.ip.hotspot.host.forEach(dev => {
      if (dev.active) {
        output.devices.push(dev.ip);
      }
    });
  } catch (error) {
    console.error(error.message);
    output.error = true;
  }
  return output;
}

async function updateDeviceStatuses() {
  const output = await scanNetwork();
  if (output.error) {
    devices.forEach(device => device.status = 0);
  } else {
    devices.forEach(device => device.status = 2);

    output.devices.forEach(ip => {
      const device = devices.find(d => d.ip === ip);
      if (device) device.status = 1;
    });
  }
  try {
    services = await getServicesStatus();
  } catch (error) {
    console.log(error.message);
    services = null;
  }
}


// ========================================================================
// =                            server startup                            =
// ========================================================================

http.createServer(app).listen(port, () => {
  console.log(`Сервер запущен на http://localhost:${port}`);
  setInterval(updateDeviceStatuses, 60 * 1000);
  updateDeviceStatuses();
  console.log("nmap сканер запущен");
  loadDb();
  setInterval(saveDb, 30_000);
  console.log('БД готова');
});
