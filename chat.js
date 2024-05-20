var needle = require('needle');
var ini=require('ini');
var fs=require('fs');
var config = fs.readFileSync(`config.ini`,{encoding : 'utf-8'});
config=ini.parse(config);

if(process.argv[2].trim()=="read"){
    var lines;
    try{
        lines=parseInt(process.argv[3].trim())
    }catch(e){
        lines=10;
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

}