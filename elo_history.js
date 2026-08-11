
const k=30;
const INITIAL=1500;
function expected(ra, rb){
        return 1/(1+Math.pow(10, (rb-ra)/400));

}

function score(home, away){
        if(home>away)return [1, 0];
        if(home<away)return [0, 1];
        return [0.5, 0.5];

}
//const {Client}=pg;
import {Client} from "pg";
const client=new Client({
        user:"username",
        host:"0.0.0.0",
        database:"database",
        password:"passward",
        port:5432
});

await client.connect();

const ratings=new Map();

const res=await client.query("select team, rating FROM elo_ratings");
//console.log(res);

for (const row of res.rows){
        ratings.set(row.team, Number(row.rating));

}
//---------------------------------------------------------
const ress=await client.query("select * from elo_history");

//console.log(ratings);

function getRating(team){
        if(!ratings.has(team)){
                ratings.set(team, INITIAL);

        }
        return ratings.get(team);

}

const matches=await client.query(`
        select *
        from stats
        order by date asc

`);
//console.log(matches);
console.log("-".repeat(60));
//function procesarDatos(){

const history=[];
for(const m of matches.rows){

        const home=m.home_team;
        const away=m.away_team;

//        console.log(home, away);

        let rh=getRating(home);
        let ra=getRating(away);
       // console.log(rh, ra + " <<<<<< rh, ra");


        const [sh, sa]=score(m.home_score, m.away_score);
//        console.log("/".repeat(20));
       // console.log(sh, sa);

        const eh=expected(rh, ra);
        const ea=expected(ra, rh);
        //console.log(eh, ea + " eh, ea");
        rh=rh+k*(sh-eh);
        ra=ra+k*(sa-ea);
//	console.log(rh, ra + "/ rh y ra");
	history.push({
		date:m.date,
		team:home,
		opponent:away,
		rating:rh,
		rating2:ra

	});
        ratings.set(home, rh);
        ratings.set(away, ra);

}

//export {procesarDatos};

//for(const [clave, valor] of ratings){
//        console.log(clave, valor);
//}

console.log(history);


console.log(ratings + "=====");
/*
for(const[team, rating] of ratings.entries()){
        await client.query(
                `
                insert into elo_ratings (team, rating)
                values ($1, $2)
                on conflict (team)
                do update set rating=excluded.rating

                `,
                [team, rating]
        );
}
*/




//for(const row of res.rows){
//      ratins.set(row.team, number(row.rating));
//}

//const rrr=await client.query(select (*) from stats);

//const rr=await client.query("select now()");
//const resultado=await client.query("select * from stats");
//console.log(resultado);
//console.log(rr.rows)







