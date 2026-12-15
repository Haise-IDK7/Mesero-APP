// Valores en miles de COP. Mantener el orden de las fotos de images.json.
const menu=[]
function group(category,rows,drink=false){
 for(const row of rows.split(';')){
  const [cost,name,detail='']=row.split('|')
  menu.push({id:menu.length,category,name,detail,drink,price:+cost*1000})
 }
}
group('Entradas','35|Ceviche de chicharrón|Guacamole, encebollado criollo, siracha y chip de plátano;35|Empanadas de la casa|7 unidades · Ají y limón;25|Patacón con hogao y queso;35|Plato de chorizos|2 unidades · Papa criolla, chimichurri y encurtidos;25|Crema de mazorca|Chorizo Villamaría y maíz crocante;25|Crema de tomate|Aguacate, pollo y maíz')
group('Para compartir','140|Picada Termales|2 personas · Chicharrón, chorizo, res, pollo, cerdo, costilla, papas y arepa')
group('Platos fuertes','40|Berenjena mediterránea|Vegetariano · Nueces · Lentejas, tomate, aceitunas, romesco y almendras;45|Arroz meloso de campo|Pollo campesino, hongos, queso Paipa y cebollín;65|Costilla de cerdo sous vide|Café, plátano maduro, panela y cacao;70|Salmón en salsa de tamarindo|Puré de yuca y espárragos;60|Trucha Termales|Limón mandarino, papa criolla, espárragos y mantequilla de hierbas;70|Lomo fino Otoño|Mole de cacao y café, arracacha, hongos y demi-glace de panela;50|Cazuela tradicional de fríjoles|Chorizo, chicharrón, aguacate, plátano y hogao;70|Churrasco a la parrilla|350 g · Papas a la francesa, chimichurri y ensalada;45|Churrasco de pollo a la parrilla|Papas en cascos, chimichurri y ensalada;45|Chuleta de cerdo|Papas a la francesa y ensalada;35|Wraps de pollo|Papas a la francesa y ensalada;50|Hamburguesa clásica|Papas a la francesa')
group('Postres','23|Queso caliente con arequipe|Queso campesino y arequipe artesanal;23|Brevas con queso;28|Torta capuchino;28|Volcán El Ruiz')
group('Pizzas','55|La Serrana|Prosciutto, stracciatella, rúgula y balsámico;55|La Española|Chorizo español, cebolla caramelizada, pimentón y miel picante;55|La Verde|Vegetariano · Nueces · Pistacho, tomates cherry y albahaca;55|La Rosé|Nueces · Mortadela, pistacho y portobellos;55|La Mediterránea|Nueces · Jamón serrano, peras, pecana y miel;60|Otoño Reserva|Bondiola, portobellos, cebolla y miel de café')
group('Pastas','55|Pappardelle de la montaña|Boloñesa gratinada con mozzarella;55|Fettuccine del Bosco|Vegetariano · Hongos, crema blanca, stracciatella y romero;65|Pappardelle al prosciutto e pistacchio|Nueces · Pistacho, tomate cherry y stracciatella;65|Tagliatelle mediterráneo|Nueces · Jamón serrano, peras, pecana y miel;75|Farfalle Otoño Reserva|Bondiola, portobellos, cebolla, café y marsala')
group('Lasañas','50|Lasaña della Nonna|Ragú boloñés, bechamel, mozzarella y parmesano;50|Lasaña del Bosco|Vegetariano · Hongos, espinaca, mozzarella y stracciatella;55|Lasaña Otoño Reserva|Roast beef, portobellos, cebolla, café y marsala')
function bar(c,s){group(c,s,true)}
bar('Calientes','20|Aguapanela con queso;22|Chocolate con queso y arepa;25|Milo con masmelos;6|Expresso|Espresso;7|Americano;12|Capuchino;11|Latte;10|Macchiato;12|Mocachino;10|Café con leche;12|Chocolate de plaza;10|Infusiones de frutas')
bar('Con licor','24|Affogatto;32|Irlandés;18|Canelazo;33|Vino caliente')
bar('Frías','22|Soda italiana de frutos rojos;22|Soda italiana de frutos amarillos;22|Soda italiana de almendras;22|Soda italiana cítrica;22|Soda italiana de liches;9|Cold brew;16|Limonada de coco;14|Limonada de cereza;14|Limonada natural;14|Limonada de mango;14|Limonada de hierbabuena;12|Agua sin gas;12|Agua con gas;15|Té Hatsu;10|Mr Tea;12|Coca Cola tradicional;12|Coca Cola Zero;12|Ginger Ale;15|Agua tónica Mil 976;20|Red Bull;15|Gatorade')
for(const fruit of ['mora','lulo','guanábana','fresa','mango','maracuyá'])bar('Jugos','13|Jugo de '+fruit+' en agua;15|Jugo de '+fruit+' en leche')
bar('Cervezas','15|Club Colombia;20|Stella Artois;20|Corona;20|Heineken;20|3 Cordilleras;4|Adicional michelado')
bar('Cócteles clásicos',"40|Gin and Tonic Gordon's;45|Tequila Mule;45|Margarita sandía;40|Piña colada;45|Pisco Sour Demonio de los Andes;45|Amaretto Sour Disaronno;40|Martini Gordon's;45|Negroni Gordon's;40|Mango Mule;40|Cantar del Ruiz;45|Old Fashioned Black Label")
bar('De autor','60|Mezcal Entre Neblinas;60|Ámbar Silvestre|Sour especiado;60|Terciopelo de los Andes')
bar('Cócteles espumantes','45|Aperol Spritz;48|Campari Spritz')
function portions(category,rows,units=['Shot','Media','Botella']){
 for(const row of rows.split(';')){
  const [name,...cost]=row.split('|')
  cost.forEach((p,i)=>{if(p)bar(category,p+'|'+name+' · '+units[i])})
 }
}
portions('Sangrías','Rosse Lyches|36|97|180;Vino blanco|36|97|180;Vino tinto|36|97|180',['Copa','½ jarra','Jarra'])
portions('Vodka','Absolut|35||350;Smirnoff|35||350')
portions('Vinos blancos','Castillo de Liria Sauvignon Blanc|||130;Marqués de Riscal Rueda|||220;Morande Sauvignon Blanc|||190;Santa Rita 120 Sauvignon Blanc||100|190;Norton Chardonnay|||170;Vino blanco de la casa|25||110',['Copa','Media','Botella'])
portions('Vinos tintos','Castillo de Liria Tempranillo|||150;Chianti Ruffino|||450;JP Chenet Merlot|||190;La Celia Reserva Malbec|||230;Marqués de Riscal Reserva|||450;Norton D.O.C. Malbec|||230;Santa Rita 120 Cabernet Sauvignon||98|190;Vino tinto de la casa|25||110',['Copa','Media','Botella'])
portions('Champagnes y espumosos','Codorniu Clásico Brut|||250;JP Chenet Blanc de Blanc Demisec|||190;Lambrusco Rosso|||150;Navarro Correas Extra Brut|||280;Veuve Clicquot|||1300;Vino espumoso de la casa|||120')
portions('Whisky y single malt',"Buchanan’s Deluxe 12 años|40|310|480;Buchanan’s 18 años|80||950;Glenlivent|55||480;Jack Daniel’s Gentleman|42||450;Johnnie Walker Black Label|40||450;Johnnie Walker Red Label|28||250;Old Parr 12 años|40|320|450;Macallan Double Cask 12 años|120||1300")
portions('Gin','Bosque de Indias|30||230;Ginebra London Number One|60||600;Ginebra Mom Love|40||450;Tanqueray Dry Gin|40||450')
portions('Aperitivos y digestivos','Crema de whisky Baileys|25|130|230;Crema de ron Cheers|25;Amaretto Disaronno|45;Aperol|30;Campari|35;Licor 43|45;Vermut Extra Dry|18;Vermut Rosso|22')
portions('Tequila y mezcal','1800 Añejo|55||660;1800 Reposado|55||650;1800 Silver|55||670;400 Conejos|56||650;Don Julio Reposado|80||850;José Cuervo Reposado|26||290')
portions('Destilados de caña','Aguardiente Amarillo de Manzanares|16|90|170;Aguardiente Antioqueño|20|95|180;Ron León Dormido|75||900;Ron Viejo de Caldas Carta de Oro|30|230|350;Ron Viejo de Caldas Juan de la Cruz|22|125|210;Ron Viejo de Caldas Tradicional|17|95|170')
