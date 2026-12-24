// Node 24, local demonstration with an in-memory SQLite database.
const http = require('node:http')
const { DatabaseSync } = require('node:sqlite')
const db = new DatabaseSync(':memory:')
db.exec('CREATE TABLE orders(id INTEGER PRIMARY KEY, tea TEXT, qty INTEGER, cents INTEGER)')
const prices = new Map([['Jasmine',425],['Taro',525],['Oolong',475]])
function order(tea, qty) {
  if (!prices.has(tea) || !Number.isInteger(qty) || qty<1 || qty>20)
    throw new RangeError('Choose a menu item and 1 to 20 drinks.')
  const cents = prices.get(tea)*qty
  const id = db.prepare('INSERT INTO orders(tea,qty,cents) VALUES(?,?,?)').run(tea,qty,cents).lastInsertRowid
  return {id, cents}
}
function page(message='') {
  const options = [...prices].map(([tea,c])=>`<option value="${tea}">${tea} · $${(c/100).toFixed(2)}</option>`).join('')
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 5').all()
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>Tea counter</title>
  <style>body{max-width:36rem;margin:8vh auto;padding:2rem;font:18px system-ui;background:#f4f1e7;color:#133f39}
  button,select,input{font:inherit;padding:.6rem;margin:6px 0 18px}button{background:#164d43;color:white;border:0}label{display:block}</style>
  <h1>Tea counter</h1><form method="post"><label>Drink<br><select name="tea">${options}</select></label>
  <label>Quantity<br><input name="qty" type="number" min="1" max="20" required value="1"></label>
  <button>Place demo order</button></form><p role="status">${message}</p><h2>Latest orders</h2>
  ${rows.map(r=>`<p>#${r.id} · ${r.qty} × ${r.tea} · $${(r.cents/100).toFixed(2)}</p>`).join('')}</html>`
}
if(require.main===module) http.createServer(async (req,res)=>{
  res.setHeader('Content-Type','text/html; charset=utf-8')
  if(req.url!=='/') return res.writeHead(404).end()
  if(req.method==='GET') return res.end(page())
  if(req.method!=='POST') return res.writeHead(405).end()
  let body=''
  for await(const part of req){
    body+=part
    if(body.length>512) return res.writeHead(413).end()
  }
  const params=new URLSearchParams(body)
  try {
    order(params.get('tea'),Number(params.get('qty')))
    res.writeHead(303,{Location:'/'}).end()
  } catch(err){
    if(!(err instanceof RangeError)) throw err
    res.writeHead(400).end(page(err.message))
  }
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080'))
module.exports={order,page}
