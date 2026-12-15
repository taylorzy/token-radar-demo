// Handwritten fictional examples. Monetary amounts in the ranking and peer charts are USD millions.
// Each row specifies name, sector, chain, TVL, weekly change (%), age (days),
// illustrative cap, stress cap, entry, exit, annual rate (%), fees ($), work (h).
const examples = [
  ["Mallow Quay","Lending","Larknet",820,6.4,372,78,72,"Open","Instant",6.2,4,0.6],
  ["Northloom","Vaults","Glintway",765,-3.2,510,69,73,"Open","Queue",7.8,6,1],
  ["Kite Orchard","Staking","Larknet",690,13.2,290,64,56,"Conditional","Lock",8.4,8,1.5],
  ["Amber Spindle","Liquidity","Finchroll",592,2.1,401,57,54,"Open","Instant",4.8,3,0.5],
  ["Violet Trestle","Vaults","Purlchain",555,-8.5,621,52,60,"Closed","Queue",3.2,5,1],
  ["Pebble Loom","Lending","Finchroll",465,4.9,350,48,44,"Open","Queue",7.2,4,0.8],
  ["Ferry Fern","Liquidity","Glintway",402,7.4,148,43,40,"Conditional","Instant",5.5,3,1.2],
  ["Coral Pantry","Staking","Purlchain",433,-2.5,512,39,42,"Open","Lock",9,7,1.5],
  ["Velvet Barrow","Lending","Glintway",350,9.1,194,35,31,"Closed","Instant",4.6,2,0.4],
  ["Tin Sparrow","Vaults","Larknet",312,1.6,285,32,30,"Open","Queue",6.5,6,0.7],
  ["Moss Arcade","Liquidity","Purlchain",234,18.5,73,27,21,"Open","Instant",10.5,7,1.3],
  ["Lake Thimble","Staking","Finchroll",220,-6.3,371,19,22,"Conditional","Lock",7,6,1],
  ["Birch Kite","Lending","Purlchain",150,2.3,197,16,15,"Open","Instant",5.8,2,0.3],
  ["Cloud Bobbin","Vaults","Glintway",147,-1.7,318,14,16,"Conditional","Queue",6,5,0.8],
  ["Dusk Pavilion","Liquidity","Larknet",97,5.8,85,11,9,"Open","Instant",8,3,0.5],
  ["Pearl Pasture","Staking","Finchroll",75,-7.2,240,7,8,"Closed","Lock",5,5,1]
].map(([name,sector,chain,tvl,growth,age,cap,stress,entry,exit,rate,fees,hours],i) =>
  ({id:i+1,name,sector,chain,tvl,growth,age,cap,stress,entry,exit,rate,fees,hours}));

// Illustrative predicted and observed pairs for a separate, fictional sample.
const peers = [
  ["Almond Bell",4,8],["Ash Comet",6,3],["Chalk Ferry",7,9],["Iris Raft",10,17],
  ["Pear Dock",12,10],["Oat Beacon",14,19],["Misty Shuttle",16,6],["Lily Gable",18,15],
  ["Hush Meadow",19,20],["Flax Channel",21,30],["Wicker Trail",22,11],["Cloud Petal",24,28],
  ["Azul Nook",28,26],["Cotton Ridge",31,38],["Tide Feather",33,47],["Golden Weft",34,20],
  ["Snail Hill",36,31],["Blue Parasol",39,41],["Glow Cedar",40,55],["Mint Basket",42,36],
  ["Saffron Mill",44,39],["Twig Parcel",46,60],["Reed Lantern",49,33],["Lake Needle",50,53],
  ["Ripple Finch",53,67],["Tulip Reef",55,44],["Fog Hopper",58,61],["Paper Current",61,36],
  ["Silver Gourd",65,56],["Grain Jetty",67,68],["Seed Ledge",70,79],["Pearl Finch",75,66]
];
