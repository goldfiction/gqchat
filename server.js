const express = require('express')
const app = express()
const { exec } = require("child_process");
var ini=require('ini');
var fs=require('fs');
var config = fs.readFileSync(`config.ini`,{encoding : 'utf-8'});
config=ini.parse(config);
const port = parseInt(config.server.port);
var lines;


app.use(express.json());

app.get('/read',(req,res)=>{
    lines=parseInt(req.query.lines||10);
    exec("tail -n "+lines+" chatlogserver.log",  (error, stdout, stderr) => {
        res.status(200).send(stdout);
    })
})

app.post('/post', (req, res) => {
    console.log(req.body);
    var date = new Date;
    var minutes = date.getMinutes();
    var hour = date.getHours();
    var role = config.users[req.body.username];

    fs.appendFile('chatlogserver.log', "["+hour+":"+minutes+"]["+req.body.username+"]: "+req.body.say+"\r\n", function (err) {
        if (err) throw err;
        res.status(200).send("OK");
        //console.log('Saved!');
    });
});

app.post('/delete',(req,res)=>{
    var role = config.users[req.body.username];
    if (role=="admin") {
        fs.writeFile('chatlogserver.log', '', function (e, r) {
            console.log('done');
            res.send('done');
        });
    }else{
        res.status(404).send("permission denied");
    }
});

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.listen(port, () => {
    console.log(`Chat server listening on port ${port}`)
})