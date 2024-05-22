const process = require('process')
process.chdir(__dirname)
var needle = require('needle');
var ini=require('ini');
var fs=require('fs');
var config = fs.readFileSync(`config.ini`,{encoding : 'utf-8'});
config=ini.parse(config);
var version="v1.0.0";

if(process.argv[2].trim()=="read"){
    var lines;
    try{
        lines=parseInt(process.argv[3].trim())
    }catch(e){
        lines=config.client.lines||10;
    }
    needle.get(config.client.server+"/read?lines="+lines, function(error, response) {
        //console.log(error)
        if (!error && response.statusCode == 200)
            console.log(response.body);
    });
} else if (process.argv[2].trim()=="say"){
    var say="";
    try {
        say = process.argv[3].trim()

        var data = {
            username: config.client.username,
            chatroom: config.client.chatroom,
            country: config.client.country,
            say:say
        };
        needle.post(config.client.server + "/post", data, {json:true}, function (error, response) {
            if (error)
                console.log(error);
            console.log(response.body);
        });
    }
    catch(e){}

}  else if (process.argv[2].trim()=="file"){
    try {
        var say=fs.readFileSync(process.argv[3].trim());

        var data = {
            username: config.client.username,
            chatroom: config.client.chatroom,
            country: config.client.country,
            say:say
        };
        needle.post(config.client.server + "/post", data, {json:true}, function (error, response) {
            if (error)
                console.log(error);
            console.log(response.body);
        });
    }
    catch(e){}

} else if (process.argv[2].trim()=="clearlog"){
    try {
        var data = {
            username: config.client.username,
            chatroom: config.client.chatroom,
            country: config.client.country
        };
        needle.post(config.client.server + "/delete", data, {json:true}, function (error, response) {
            if (error)
                console.log(error);
            console.log(response.body);
        });
    }
    catch(e){}
} else if (process.argv[2].trim()=="--version"||process.argv[2].trim()=="-v"){
    console.log(version)
} else if (process.argv[2].trim()=="--help"||process.argv[2].trim()=="-h"){
    console.log("gqchat is a very simple chat engine");
    console.log("----");
    console.log("Use read to read latest chat log");
    console.log("node chat.js read [#_of_lines]");
    console.log("----");
    console.log("Use say to post chat log")
    console.log("node chat.js say \"hello world\"");
}