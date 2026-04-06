/**
 * INTRANET GEST-LINE — Serveur SaaS (Railway)
 * PORT dynamique + WebSocket natif + persistance JSON
 */
const http   = require('http');
const fs     = require('fs');
const path   = require('path');
const crypto = require('crypto');

const PORT      = parseInt(process.env.PORT || '3000', 10);
const DATA_DIR  = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const DATA_FILE = path.join(DATA_DIR, 'data.json');

const DEFAULT_DATA = {
  formulaires: [],
  sdDettes: {
    autres: [
      {nature:'TVA',periode:'07/2023',montant:1200,amr:1000,reelle:1200,info:'Oui',dateEnvoi:'2023-07-15',moyen:'Email',retour:''},
      {nature:'IS', periode:'06/2023',montant:3500,amr:3500,reelle:3500,info:'Non',dateEnvoi:'',moyen:'',retour:''}
    ],
    prel: [{periode:'07/2023',preleve:850,du:900,statut:'En cours',dateReg:'',obs:'Écart à régulariser'}]
  },
  rafData: [
    {nom:'J10 CONSULTING',type:'URSSAF/MSA',montant:50748,statut:'radie',cause:'',debut:'Juillet 2022',fin:'Octobre 2025'},
    {nom:'MSN COFFRAGE',type:'URSSAF/MSA',montant:3118.50,statut:'dette',cause:'Rejet titre paiement banque',debut:'Septembre 2025',fin:'Novembre 2025'},
    {nom:'BARRY TRANSPORTS',type:'URSSAF/MSA',montant:11577.01,statut:'dette',cause:'',debut:'Décembre 2023',fin:'Octobre 2025'},
    {nom:'SAWA EXPRESS DELIVERY',type:'URSSAF/MSA',montant:13640,statut:'radie',cause:'',debut:'Novembre 2024',fin:'Septembre 2025'},
    {nom:'FAIZ HAIR',type:'URSSAF/MSA',montant:0,statut:'solde',cause:'',debut:'',fin:''}
  ],
  plDossiers: [
    {nom:'A&M FACADE',c:'Rita',s:1,j:'Lundi'},{nom:'ASENOV OGNYAN',c:'Linda',s:1,j:'Lundi'},{nom:'CAFE DES CORDELIERS',c:'Rita',s:1,j:'Lundi'},{nom:'DY FACADES',c:'Linda',s:1,j:'Lundi'},{nom:"L'AINDEPENDANT",c:'Linda',s:1,j:'Lundi'},{nom:'KADE TRANSPORTS',c:'Rita',s:1,j:'Lundi'},{nom:'TRANSPORT AGBEMELE',c:'Rita',s:1,j:'Lundi'},
    {nom:'AB ISOLATION 71',c:'Rita',s:1,j:'Mardi'},{nom:'ASIL BATIMENT',c:'Linda',s:1,j:'Mardi'},{nom:'DALL AUTO',c:'Rita',s:1,j:'Mardi'},{nom:'BEY KEBAB',c:'Linda',s:1,j:'Mardi'},{nom:'KATE',c:'Linda',s:1,j:'Mardi'},{nom:'GEST-LINE',c:'Rita',s:1,j:'Mardi'},{nom:'LE MAESTRO',c:'Linda',s:1,j:'Mardi'},{nom:'DIMI SERVICE',c:'Rita',s:1,j:'Mardi'},
    {nom:'A,Y,Z',c:'Rita',s:1,j:'Mercredi'},{nom:'BIABIA',c:'Linda',s:1,j:'Mercredi'},{nom:'FAIZ HAIR',c:'Rita',s:1,j:'Mercredi'},{nom:'HALCEO',c:'Linda',s:1,j:'Mercredi'},{nom:'LE FASSI',c:'Rita',s:1,j:'Mercredi'},{nom:'LE SEPT',c:'Linda',s:1,j:'Mercredi'},{nom:'SODI SERVICES',c:'Linda',s:1,j:'Mercredi'},{nom:'CHAB TRAVAUX',c:'Rita',s:1,j:'Mercredi'},
    {nom:'BARRY TRANSPORTS',c:'Rita',s:1,j:'Jeudi'},{nom:'COCOONING',c:'Linda',s:1,j:'Jeudi'},{nom:'IM SSIAP',c:'Linda',s:1,j:'Jeudi'},{nom:'ONE STYL BEAUTY',c:'Linda',s:1,j:'Jeudi'},{nom:'AGRI VITI SERVICE 71',c:'Rita',s:1,j:'Jeudi'},{nom:'SOPARM DISTRIBUTION BAZARS',c:'Linda',s:1,j:'Jeudi'},{nom:'LE PACHA KEBAB',c:'Rita',s:1,j:'Jeudi'},
    {nom:'BOURGOGNE TP',c:'Rita',s:1,j:'Vendredi'},{nom:'DIBOBOKI',c:'Linda',s:1,j:'Vendredi'},{nom:'HYPE MEDIA',c:'Rita',s:1,j:'Vendredi'},{nom:'ISOL ER',c:'Linda',s:1,j:'Vendredi'},{nom:'TCP INTER',c:'Linda',s:1,j:'Vendredi'},{nom:'SONIKWALL',c:'Rita',s:1,j:'Vendredi'},{nom:'FORESTIER FILEV',c:'Rita',s:1,j:'Vendredi'},
    {nom:'HAMZA TRANSPORT',c:'Linda',s:2,j:'Lundi'},{nom:'AKGUN',c:'Linda',s:2,j:'Lundi'},{nom:'BOUSKIA ELITE SOCIETE',c:'Rita',s:2,j:'Lundi'},{nom:'AQUA VIREL',c:'Linda',s:2,j:'Lundi'},{nom:'WAS NA WAS',c:'Linda',s:2,j:'Lundi'},{nom:'MME BRUNET AURELIE',c:'Rita',s:2,j:'Lundi'},
    {nom:'WURI SOUND',c:'Linda',s:2,j:'Mardi'},{nom:'O MY FOOD',c:'Linda',s:2,j:'Mardi'},{nom:'AY MENUISERIE',c:'Rita',s:2,j:'Mardi'},{nom:'PRO NETTOYAGE 71',c:'Linda',s:2,j:'Mardi'},{nom:'SARL AMDOU TRANSPORT',c:'Rita',s:2,j:'Mardi'},{nom:'RESTAURANT AU MBOA',c:'Linda',s:2,j:'Mardi'},
    {nom:'ADOUMA TEA',c:'Linda',s:2,j:'Mercredi'},{nom:'DESTIN FEERIQUE',c:'Linda',s:2,j:'Mercredi'},{nom:'BARRY TRAVAUX RENOVATION',c:'Rita',s:2,j:'Mercredi'},{nom:'MR RENOVATION',c:'Linda',s:2,j:'Mercredi'},{nom:'RESTAURANT LOJO CHIVAS',c:'Linda',s:2,j:'Mercredi'},{nom:'NOORI COIFFURE',c:'Rita',s:2,j:'Mercredi'},
    {nom:"AUX SAVEURS D'AILLEURS",c:'Linda',s:2,j:'Jeudi'},{nom:'CELIK BAT',c:'Linda',s:2,j:'Jeudi'},{nom:'MAIMOUNA TRANSPORT',c:'Rita',s:2,j:'Jeudi'},{nom:'ISAAC TRANSPORT',c:'Linda',s:2,j:'Jeudi'},{nom:'SAS BROTHERS',c:'Linda',s:2,j:'Jeudi'},{nom:'RA SECURITE COMPANY',c:'Rita',s:2,j:'Jeudi'},
    {nom:'MSN COFFRAGE',c:'Linda',s:2,j:'Vendredi'},{nom:'EPICERIE EXOTIQUE CHEZ ROSE',c:'Linda',s:2,j:'Vendredi'},{nom:'CRISPY NAN',c:'Linda',s:2,j:'Vendredi'},{nom:'MAIN VERTE 71',c:'Linda',s:2,j:'Vendredi'},{nom:'NHG',c:'Rita',s:2,j:'Vendredi'},{nom:'SOPHYA TRANSPORT',c:'Rita',s:2,j:'Vendredi'}
  ],
  plNonPl: [{nom:'DELTA CONCEPT'},{nom:'OMEGA SERVICES'},{nom:'ZENITH BTP'}]
};

function loadData() {
  try { if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE,'utf8')); }
  catch(e) { console.error('[DATA] Lecture échouée:',e.message); }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData(data) {
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(data,null,2),'utf8'); }
  catch(e) { console.warn('[DATA] Écriture échouée (mode mémoire):',e.code); }
}

let appData = loadData();

// ── WebSocket natif ───────────────────────────────────────────────────────────
const clients = new Set();

function wsHandshake(req, socket) {
  const accept = crypto.createHash('sha1')
    .update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n');
}

function wsDecode(buf) {
  if (buf.length < 2) return null;
  const masked = (buf[1]&0x80)!==0;
  let len=buf[1]&0x7f, off=2;
  if (len===126){len=buf.readUInt16BE(2);off=4;}
  if (buf.length < off+(masked?4:0)+len) return null;
  let data;
  if (masked){const m=buf.slice(off,off+4);off+=4;data=Buffer.alloc(len);for(let i=0;i<len;i++)data[i]=buf[off+i]^m[i%4];}
  else data=buf.slice(off,off+len);
  return data.toString('utf8');
}

function wsEncode(msg) {
  const p=Buffer.from(msg,'utf8'),l=p.length;
  let h;
  if(l<126){h=Buffer.alloc(2);h[0]=0x81;h[1]=l;}
  else{h=Buffer.alloc(4);h[0]=0x81;h[1]=126;h.writeUInt16BE(l,2);}
  return Buffer.concat([h,p]);
}

function broadcast(data, excludeSocket) {
  const frame = wsEncode(JSON.stringify(data));
  for (const s of clients) {
    if (s!==excludeSocket && !s.destroyed) { try{s.write(frame);}catch(_){} }
  }
}

// ── HTTP ──────────────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if (req.method==='OPTIONS'){res.writeHead(204);res.end();return;}

  if (req.method==='GET' && (url==='/'||url==='/index.html')) {
    fs.readFile(path.join(__dirname,'index.html'),(err,data)=>{
      if(err){res.writeHead(500);res.end('index.html introuvable');return;}
      res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});res.end(data);
    });return;
  }

  if (req.method==='GET' && url==='/data') {
    res.writeHead(200,{'Content-Type':'application/json;charset=utf-8'});
    res.end(JSON.stringify(appData));return;
  }

  if (req.method==='POST' && url==='/data') {
    let body='';
    req.on('data',c=>{body+=c;if(body.length>5e6){res.writeHead(413);res.end('Trop volumineux');}});
    req.on('end',()=>{
      try {
        appData=JSON.parse(body);
        saveData(appData);
        broadcast({type:'sync',data:appData},req.socket);
        res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}');
      } catch(e){res.writeHead(400);res.end('JSON invalide');}
    });return;
  }

  if (req.method==='GET' && url==='/health') {
    res.writeHead(200,{'Content-Type':'application/json'});
    res.end(JSON.stringify({status:'ok',clients:clients.size,uptime:Math.floor(process.uptime())}));return;
  }

  res.writeHead(404);res.end('Non trouvé');
});

server.on('upgrade',(req,socket)=>{
  if(req.headers['upgrade']!=='websocket'){socket.destroy();return;}
  wsHandshake(req,socket);
  clients.add(socket);
  console.log(`[WS] +client (${clients.size} connecté(s))`);
  let buf=Buffer.alloc(0);
  socket.on('data',chunk=>{buf=Buffer.concat([buf,chunk]);const msg=wsDecode(buf);if(msg!==null){buf=Buffer.alloc(0);if(msg==='__ping__')try{socket.write(wsEncode('__pong__'));}catch(_){}}});
  socket.on('close',()=>{clients.delete(socket);console.log(`[WS] -client (${clients.size} connecté(s))`);});
  socket.on('error',()=>clients.delete(socket));
});

server.listen(PORT,'0.0.0.0',()=>{
  console.log(`\n✓ Intranet GEST-LINE — port ${PORT}`);
  console.log(`✓ Données : ${DATA_FILE}`);
  console.log(`✓ Env : ${process.env.RAILWAY_ENVIRONMENT||'local'}\n`);
});
