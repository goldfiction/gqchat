const telnetlib = require('telnetlib');
const express = require('express')
const app = express()
const { exec } = require("child_process");
var ini=require('ini');
var fs=require('fs');
var config = fs.readFileSync(`config.ini`,{encoding : 'utf-8'});
config=ini.parse(config);
const port = parseInt(config.server.port);
var lines;
var username="unknown";
var newline="\n";

app.use(express.json());
app.use(express.urlencoded())

app.get('/read',(req,res)=>{
    lines=parseInt(req.query.lines||config.client.lines||10);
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
        res.redirect("/");
        //res.status(200).send("OK");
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

var formHtml=fs.readFileSync("form.html");
//var headerHtml=fs.readFileSync("header.html");

app.get('/', (req, res) => {
    lines=parseInt(req.query.lines||config.client.lines||10);
    exec("tail -n "+lines+" chatlogserver.log",  (error, stdout, stderr) => {
        res.status(200).send("<body><pre>"+stdout+"</pre>"+formHtml+"</body>");
    })
})

app.listen(port, () => {
    console.log(`Chat server listening on port ${port}`)
})

function prompt(){
    return "["+username+"]:";
}

const server = telnetlib.createServer({}, (c) => {

    c.on('negotiated', () => {
        c.write('Welcome! Please set your username using /setname.')
        c.write(newline);
        c.write(prompt());
    });

    c.on('end',()=>{
        c.write(newline);
        c.write("Goodbye!");
        c.write(newline);
    })

    c.on('data', (data) => {
        data=data.toString().trim();
        datas=data.split(" ");
        if (data=="exit"){
            c.write(newline);
            c.write("Goodbye!");
            c.write(newline);
            process.exit();
        } else if (datas[0]=="chatlog"){
            lines=parseInt(datas[1]||config.client.lines||10);
            exec("tail -n "+lines+" chatlogserver.log",  (error, stdout, stderr) => {
                c.write(stdout);
                c.write(newline);
                c.write(prompt());
            })
        } else if (datas[0]=="say"){
            var date = new Date;
            var minutes = date.getMinutes();
            var hour = date.getHours();
            var role = config.users[username];
            datas.shift();
            say=datas.join(" ");
            fs.appendFile('chatlogserver.log', "["+hour+":"+minutes+"]["+username+"]: "+say+"\r\n", function (err) {
                if (err) throw err;
                c.write("OK");
                c.write(newline);
                c.write(prompt());
            });
        } else if (datas[0]=="/setname"){
            username=datas[1].trim();
            c.write("Username set to "+username);
            c.write(newline);
            c.write(prompt());
        } else{
            c.write(data);
            c.write(newline);
            c.write("Huh?");
            c.write(newline);
            c.write(prompt());
        }
    });

});

server.listen(config.telnet.port);
console.log("Telent server listening on port "+config.telnet.port);