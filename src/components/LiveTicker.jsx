import React, { useState, useEffect } from 'react';
import { Volume2, Mail } from 'lucide-react';
import { LOCALE_NAMES } from '@/lib/localeNames';
import { IN_HOUSE_GAMES, pickPgGame, pickJiliGame, pickEndoGame, pickWgGame, hasEndoGames, hasWgGames, jiliWin, jiliLoss, pgWin, pgLoss } from '@/lib/liveTickerAmounts';

// Live ticker shown below the home banners: a black pill-shaped marquee with
// golden text scrolling right→left. The feed regenerates every few seconds
// with fresh unique names + new deposit / withdraw / win amounts so the same
// message never repeats.
const NAMES = ['Alex','Brandon','Carlos','Diego','Emma','Fatima','Gabriel','Hassan','Ivan','Jamal','Kevin','Liam','Marco','Nadia','Omar','Pablo','Quinn','Ravi','Sofia','Tariq','Umair','Victor','Waleed','Xander','Yusuf','Zara','Aria','Bilal','Chen','Dario','Esra','Farhan','Gina','Hiro','Ines','Jana','Kofi','Lena','Mona','Niko','Adam','Amir','Andrei','Arjun','Arthur','Asad','Austin','Bryan','Cesar','Chase','Cody','Colin','Damian','Daniel','Dimitri','Edgar','Elias','Ezra','Felix','Fernando','Gavin','Grant','Hamza','Haris','Hendrik','Hugo','Ibrahim','Isaac','Jace','Jaxon','Joel','Jonas','Kai','Kamil','Kareem','Karter','Kiran','Kyril','Lance','Leon','Logan','Luca','Mahir','Marcus','Mateo','Max','Mehdi','Miguel','Nasir','Nathan','Noah','Oliver','Orion','Oscar','Owen','Paolo','Peter','Philip','Rafael','Rashid','Reza','Rohan','Roman','Ryan','Samir','Sandro','Sergio','Shane','Solomon','Stefan','Tariq','Theo','Tomas','Tyrell','Umar','Valery','Vidal','Vince','Wade','Winston','Xavi','Yannick','Yousef','Zaid','Zane','Zorian','Abdul','Adnan','Akira','Albie','Aldo','Aleks','Aliyah','Amari','Amina','Anya','Ariella','Astrid','Aura','Avani','Avril','Bala','Bea','Bella','Benji','Bowie','Brody','Cade','Caleb','Callum','Camila','Cara','Carmen','Cassia','Catalina','Celia','Chanda','Charli','Ciara','Cleo','Conrad','Cyrus','Dahlia','Dane','Dante','Daria','Dax','Devin','Dhruv','Dion','Dita','Dorian','Eden','Elif','Elin','Elise','Enzo','Esha','Esme','Estelle','Etienne','Evan','Faisal','Faris','Felipe','Finn','Florian','Francesco','Freya','Gabby','Gian','Gianna','Gretel','Hadi','Hana','Hannelore','Harper','Helena','Henrik','Hermia','Hunter','Iain','Idris','Ila','Imani','Ingrid','Ishaan','Jada','Jagger','Jakub','Jasper','Jaya','Jett','Joon','Jude','Jules','Juniper','Kabir','Kael','Kalin','Kamil','Kanon','Karim','Kasper','Kavya','Kellan','Kenzo','Kesha','Kian','Kira','Koen','Krešimir','Kyra','Lacey','Laila','Landon','Lara','Lars','Lauren','Leandro','Leif','Leonid','Leyla','Lior','Liv','Lola','Lucian','Lyra','Madison','Maeve','Makoto','Malik','Manuel','Marcel','Margot','Marina','Marisol','Marius','Matilda','Maud','Mauro','Mckenna','Mehmet','Melia','Mercer','Micah','Mila','Mira','Mirza','Moe','Moritz','Mura','Naim','Nancy','Naomi','Nasir','Naveed','Nelson','Neo','Niamh','Niklas','Niko','Nina','Noor','Nori','Nyssa','Octavio','Odessa','Olesia','Oren','Ozzy','Pascal','Penelope','Pia','Pierce','Priya','Rafal','Raine','Rashid','Reema','Remi','Ren','Rhea','Riley','Rina','Rocco','Rohan','Romy','Roni','Roscoe','Ruth','Saana','Sabrina','Sahil','Salim','Sami','Sana','Sander','Saniya','Sasha','Saul','Scarlett','Sebastien','Selina','Shannon','Shiloh','Shoya','Siana','Sienna','Silas','Silvia','Simone','Siran','Soren','Stella','Suki','Sully','Sunil','Sven','Tahir','Talia','Tamir','Tara','Taryn','Tatiana','Teo','Thandi','Theron','Tia','Tibo','Tilden','Tomas','Toni','Tristan','Tariq','Ulla','Ulrik','Uma','Umberto','Vadim','Vaughn','Vega','Velma','Veta','Vidal','Vidar','Vincenzo','Viraj','Viviana','Vlad','Wade','Wali','Wander','Warrick','Wayan','Wes','Willa','Wren','Wyatt','Xena','Xiang','Yara','Yasin','Yazid','Yelena','Yonas','Yuki','Yuna','Zara','Zarya','Zayd','Zephyr','Zola','Zorion','Abel','Adele','Adelina','Aditya','Agnes','Aileen','Aisha','Akosua','Alaina','Albert','Alden','Alessio','Alette','Alfred','Aliyah','Alphonse','Amadeus','Aman','Amber','Amira','Anastasia','Anders','Angel','Anika','Anouk','Antoine','Antonella','Aoki','Apostolos','Aram','Arden','Ares','Ari','Ariel','Arman','Armin','Asher','Ashwin','Aurelia','Avery','Ayaan','Ayako','Aylin','Aziz','Babak','Bastien','Belinda','Beniam','Berk','Bianca','Bo','Bodhi','Boris','Bran','Bree','Brendan','Bridget','Brisa','Buster','Cai','Cailin','Camille','Cara','Carey','Carina','Carlo','Cassian','Catherine','Cayden','Cecilia','Cerys','Chandra','Chase','Cheyenne','Chloe','Cian','Clara','Clarke','Clement','Coby','Cole','Conan','Constantine','Corbin','Cosima','Cyril','Daan','Dagny','Daichi','Dakota','Dalton','Damaris','Damla','Daneel','Daniela','Dario','Darlene','Darrell','Dasha','Davina','Daya','Deanna','Declan','Delia','Demir','Deniz','Deren','Desmond','Devon','Diala','Dina','Dionne','Dita','Dmitri','Dominik','Dorian','Dragan','Drishti','Dua','Dunya','Durba','Duska','Dymitr','Dyami','Easton','Eben','Echo','Eda','Eddard','Edison','Edmund','Eero','Efrat','Egan','Ehsan','Elan','Eldar','Eliana','Elif','Elina','Eliska','Eliza','Elke','Elspeth','Elton','Elysia','Emanuel','Ember','Emerson','Emilee','Emir','Emmett','Enrico','Enrique','Eran','Ergun','Erin','Esat','Eshe','Esti','Eteri','Etka','Eugen','Evanthe','Evrim','Ezgi','Faiz','Falk','Farah','Faro','Fawzi','Fergus','Ferran','Filip','Fintan','Fiorella','Fisher','Flavio','Folke','Fosca','Frances','Francis','Frida','Fritz','Furkan','Gad','Galen','Gani','Garret','Gaspard','Gavin','Gemma','Gene','Genoa','Geo','Gerald','Giacomo','Gianluca','Gigi','Gil','Gilda','Gilles','Gintaras','Giuliana','Gizem','Goran','Gorka','Govind','Grainne','Graig','Greer','Griffin','Gunter','Gur','Gus','Gyan','Haakon','Hadi','Hakan','Halia','Hamza','Hanae','Hannelore','Harkan','Harlan','Haroun','Hattie','Hayden','Heiko','Helin','Helle','Hemant','Henrik','Hera','Hercul','Hermine','Hila','Hobart','Honza','Horacio','Huong','Huy','Iago','Iain','Ib','Iben','Idris','Ife','Igor','Ila','Ilhan','Ina','Inka','Ioana','Ira','Irem','Irini','Isa','Isolde','Itzel','Iulian','Iva','Ivo','Iyad','Iza','Jabez','Jade','Jafar','Jago','Jaime','Jakub','Jamal','Jamey','Janna','Jareth','Jaron','Jasmin','Jasper','Javed','Jaylan','Jayson','Jazmin','Jean','Jed','Jem','Jesperi','Jettie','Jian','Jibril','Jocelyn','Joan','Job','Jock','Jola','Jon','Joonas','Jordan','Jori','Jorryn','Josip','Jovan','Jovanna','Jozsef','Juba','Judah','Julien','Jun','Junaid','Justus','Kaan','Kacen','Kaelen','Kaira','Kaito','Kakhi','Kal','Kalea','Kaleb','Kalina','Kalle','Kamal','Kamini','Kanoa','Karena','Karri','Kasimir','Kasper','Kata','Katalin','Kavi','Kayden','Keaton','Keefe','Kelvin','Kendra','Kenti','Kenzo','Kerem','Kesavan','Ketan','Khalid','Khaya','Kian','Kiel','Kiki','Kilian','Kim','Kira','Kirsi','Kit','Klaas','Knox','Koray','Kord','Korin','Kos','Kosta','Kris','Krish','Kurt','Ky','Kym','Ladislav','Lagan','Lail','Laird','Lale','Lam','Lander','Landon','Lane','Laram','Larisa','Lasse','Latif','Lau','Laurel','Lav','Laxmi','Leal','Leander','Lecia','Lee','Leena','Leif','Leith','Lena','Leo','Levon','Lew','Lewis','Liana','Liesl','Lin','Linus','Liron','Lisha','Liv','Liva','Logan','Loki','Lona','Lorand','Lore','Lorenzo','Lori','Lowri','Luay','Luc','Lucian','Luiz','Lujza','Luna','Lyra','Maan','Madhav','Mads','Magnus','Mahin','Mahir','Maike','Maj','Makena','Makis','Maksim','Mala','Malina','Mandal','Manu','Mara','Marcin','Marek','Margit','Marius','Marla','Marlow','Marlin','Maro','Marisol','Marja','Marjolijn','Marten','Martha','Martim','Marty','Masaru','Mate','Matej','Mathieu','Matyas','Mauro','Maven','Maxim','Maya','Mazin','Meena','Mehmet','Meka','Meli','Melvyn','Mendel','Meral','Merv','Meta','Micha','Mika','Mikael','Mikel','Mila','Milan','Miles','Milena','Milla','Mimi','Min','Mina','Minh','Mio','Mira','Mireille','Misha','Miso','Mitul','Mohan','Moira','Mokhtar','Mol','Mona','Moray','Moritz','Morten','Moshe','Mounir','Munir','Murat','Murray','Musa','Myra','Naci','Nadeem','Nadia','Nagisa','Naia','Naila','Naim','Najib','Nalani','Nanda','Nanna','Naoko','Nari','Nasir','Natan','Nathanael','Naveen','Navid','Naya','Neel','Neema','Nemo','Nestor','Nevzat','Ngozi','Nichol','Nick','Niko','Nima','Nina','Nino','Nissa','Noa','Noam','Nobu','Nol','Nola','Nori','Norina','Norm','Nosheen','Nouh','Nuri','Nusra','Nyx','Oakes','Obadiah','Oktay','Olalla','Olesia','Olu','Omar','Onur','Orhan','Orion','Orla','Ors','Oskar','Otilia','Otis','Ove','Oya','Ozzy','Pablo','Paco','Paddy','Pali','Palmer','Pan','Parvin','Pat','Peni','Penny','Percy','Petra','Phaedra','Phani','Pia','Pierce','Pijus','Pim','Pio','Pol','Polly','Pono','Pran','Priit','Puneet','Qamar','Quentin','Quill','Quint','Rabi','Rada','Rafael','Rafe','Rage','Raimo','Raine','Raja','Rakel','Ralf','Rami','Ramses','Rana','Rashid','Rasmus','Raul','Ravi','Reba','Reeg','Reko','Remi','Ren','Rene','Reza','Rhiannon','Ria','Ric','Ridvan','Rien','Riff','Rigo','Rika','Riku','Rilla','Rin','Rio','Risa','Rish','Ristan','Rita','Ritvik','Riv','River','Riyad','Riya','Roan','Robi','Roc','Roderick','Rohit','Rok','Roman','Ron','Roni','Rory','Ross','Rowan','Ruben','Rudi','Rune','Rupert','Rush','Ruya','Ryan','Ryo','Saba','Sabit','Sachin','Sadie','Saffron','Sage','Sahin','Sahil','Saif','Saiph','Saj','Sakin','Saleem','Salo','Saloni','Salvador','Sam','Sammi','Sana','Sander','Sandhya','Sani','Sanjeev','Sanne','Santi','Saoirse','Sara','Sarp','Sasha','Sathi','Sava','Saxon','Say','Scarlett','Schura','Sebastian','Selene','Selin','Sen','Sera','Serhan','Serik','Seth','Sevda','Severin','Shaan','Shahid','Shai','Shan','Shankar','Shari','Shayan','Shea','Shehryar','Shimon','Shiva','Sholto','Shreya','Shyam','Sib','Siana','Sidi','Sil','Sila','Silver','Silvia','Sim','Sima','Sinan','Sine','Sita','Siva','Siwoo','Sjef','Skender','Sky','Slav','Smaranda','Smi','Sohaib','Soki','Sol','Soman','Sona','Song','Sonja','Sophus','Sorin','Soroush','Stef','Stellan','Sten','Stev','Stig','Stjepan','Stoyan','Suan','Suat','Subhi','Sudhir','Sue','Suh','Suhail','Sujan','Suki','Sule','Suman','Sung','Suni','Sunniva','Suraj','Suresh','Surya','Sven','Svit','Sya','Syb','Sylvain','Sylvia','Szabolcs','Tab','Tada','Tai','Taichi','Tahirah','Taiga','Taim','Taiyo','Taj','Taka','Takao','Tal','Tala','Talin','Talvi','Tam','Tamir','Tamlin','Tan','Tao','Tarick','Tariq','Tashi','Tasos','Tato','Tavia','Tay','Taylor','Te','Tehilla','Teo','Teodoro','Terence','Terry','Terryll','Tew','Thad','Thanos','Theresa','Thiago','Thilo','Thomas','Tian','Tiarnan','Tibor','Tida','Tijen','Tik','Till','Tima','Timm','Timur','Tina','Tine','Ting','Tinus','Tiziano','Toan','Tobias','Todor','Tomas','Tommi','Tomo','Tona','Toni','Topi','Tor','Tori','Torsten','Tosca','Trace','Trae','Tristan','Troy','Tuan','Tully','Tunc','Tupac','Turhan','Ty','Tye','Tyson','Tzvi','Ubaid','Ugur','Ugo','Ulrike','Um','Umer','Una','Unni','Umit','Uri','Uriel','Urs','Usman','Utkarsh','Uwe','Vaclav','Vadhir','Vaggelis','Vahid','Vaino','Vakhtang','Val','Valdemar','Valentin','Valko','Vallery','Van','Vanja','Varden','Varun','Vasilis','Vasco','Vasko','Vasu','Veijo','Veit','Vel','Vele','Veli','Ventura','Vera','Veron','Veronika','Vesa','Vesna','Victor','Vida','Viggo','Vihar','Vik','Vil','Viljo','Ville','Vin','Vinay','Vincent','Vinh','Vinson','Violet','Virgil','Vishal','Vito','Vittorio','Viv','Viviksha','Vlad','Vo','Vod','Volker','Volt','Vono','Vratislav','Vulcan','Vyas','Waheed','Waleed','Wallace','Wan','Warrick','Waseem','Wayde','Weikko','Wendell','Wen','Wex','Wib','Wick','Wido','Wietse','Wil','Wiley','Wilfred','Willem','Willy','Windsor','Wlodek','Wob','Wojtek','Wolf','Wout','Wyatt','Wym','Xander','Xanto','Xaver','Xavi','Xenia','Xhan','Xiaobo','Xiang','Xin','Xoan','Xochipilli','Yahya','Yair','Yakov','Yam','Yaman','Yami','Yana','Yanick','Yann','Yara','Yarom','Yaro','Yash','Yasin','Yasmin','Yavuz','Yehuda','Yelda','Yen','Yeo','Yev','Yiannis','Yigit','Ylldrit','Yngvar','Yoko','Yordani','Yorman','Yos','Yousra','Yrjan','Yu','Yuan','Yuki','Yuna','Yunus','Yuri','Yusef','Yusra','Yuval','Yves','Yvon','Zack','Zafar','Zahra','Zaid','Zaira','Zak','Zaki','Zalman','Zander','Zane','Zaria','Zarif','Zayed','Zaza','Zdravko','Zeb','Zeki','Zeljko','Zeyn','Zhi','Zhong','Zhu','Ziad','Ziga','Zisis','Ziv','Ziya','Zlatan','Zoa','Zoha','Zohra','Zoltan','Zoran','Zos','Zubair','Zuko','Zura','Zurab','Aaden','Baird','Calla','Dax','Ember','Finley','Garren','Halle','Ila','Joren','Kael','Liora','Maddox','Nessa','Orin','Pax','Quillan','Rivka','Sela','Tovin','Una','Vesper','Wren','Xara','Yael','Zev','Alba','Brant','Caius','Delphine','Eilonwy','Faelan','Gareth','Hesper','Isolde','Jory','Kipp','Luken','Mireille','Niall','Owain','Perrin','Rhys','Sorcha','Talan','Ula','Vada','Wyatt','Xylia','Yseult','Zane','Ainsley','Bramwell','Ceri','Dru','Eira','Fenella','Goran','Haig','Idony','Jovian','Keeva','Lamond','Morwenna','Nyssa','Oisin','Phaidra','Rafferty','Senan','Tarrant','Ursel','Vimal','Whit','Xanthe','Yannic','Zella','Alaric','Belphoebe','Cianan','Dagney','Eponine','Fflur','Griffin','Havelock','Iseabail','Jacinta','Kaelin','Lirona','Meriol','Neema','Odhran','Petra','Roone','Saundra','Trefor','Udele','Vivenna','Wymer','Ximen','Yvaine','Zolie','Aurelius','Bina','Ceinwen','Derron','Eglantine','Ffion','Glynn','Hawise','Iolanthe','Jancis','Kaelia','Lothair','Melisande','Nemon','Oriel','Paloma','Renfrew','Saoirse','Teyrn','Ulla','Verrill','Wymond','Xanti','Yseulte','Zsa','Aldric','Brida','Cathal','Drea','Elspeth','Farran','Grainne','Heddwyn','Iowerth','Joryn','Kaelen','Lyra','Mael','Niam','Owney','Pellinor','Rhydderch','Siofra','Turlough','Ualtar','Vortigern','Wystan','Xanthus','Yvor','Zephyrine','Anraí','Bao','Cai','Dónal','Eibhlin','Fearghal','Gobnait','Íde','Laoise','Muirne','Nollaig','Oisín','Ruaidhrí','Sadbh','Tadgh','Úna','Bébhinn','Caoimhe','Darragh','Eoghan','Fiachra','Gráinne','Iollan','Maeliosa','Nessa','Odhran','Saoirse','Tadhg','Aibhilín','Bláthnaid','Cillian','Deirdre','Éamon','Fionn','Galvin','Íomhar','Lughaidh','Maeve','Niall','Orlaith','Rónán','Searbhreathach','Tomhaltán','Uaine','Aghamora','Berrach','Cael','Doireann','Eimhín','Faelán','Garbhán','Huacha','Ioruath','Labhrás','Muireann','Nuadha','Odran','Ríoghnach','Seachnall','Treasach','Aonghus','Bréanainn','Cathaoir','Dubhghlas','Eanna','Feidhlim','Gormlaith','Hugues','Iollann','Lochlann','Maedoc','Nemain','Odhrán','Piaras','Rónán','Sláine','Trea','Ailbhe','Branán','Ceara','Dymphna','Ealadhach','Fionnán','Guaire','Haines','Ina','Jarlath','Kian','Lennan','Mochta','Nuala','Odharnait','Peigín','Ríghnach','Sinéad','Tadhg','Aleen','Bairbre','Cairbre','Dairine','Ealga','Fachtna','Garrán','Hilda','Iníon','Jokull','Kaelo','Lile','Morgaine','Nuala','Oona','Padraigin','Rhiain','Sláine','Tara','Aindriu','Beatha','Caelainn','Dearbháil','Eachraidh','Féidhlim','Gormfhlaith','Hedvika','Isibeal','Jorundr','Kaelin','Liadan','Muiri','Nádhlaigh','Odharnait','Proinsias','Raghnall','Somhairle','Treasach','Aodh','Bébinn','Caoilfhionn','Dubhaltach','Éibhir','Féidhlimidh','Géibheann','Hjörtur','Íosold','Jokul','Kjartan','Leifr','Mór','Njáll','Óttar','Rurik','Solveig','Thjodhild','Urd','Véurr','Yngvild','Astrid','Bjorn','Cyrus','Dagny','Edda','Freyr','Gudrun','Hakon','Ivar','Jarl','Kari','Lagertha','Magnus','Nora','Olaf','Ragnvald','Sigrid','Torsten','Ulf','Vali','Yrsa','Alfhild','Bodil','Cnut','Dagmar','Eir','Frodi','Gunnhild','Hilda','Ingemar','Jarlath','Knut','Leif','Magnar','Njal','Orvar','Ragnar','Sigyn','Tyr','Urd','Vidar','Alvis','Bjarni','Dalla','Eilif','Frigg','Gorm','Hedda','Ivar','Ketil','Lief','Mundil','Norve','Otrygg','Rollo','Sigvat','Thora','Vafthrudnir','Yngvar','Asger','Borg','Calbh','Dvalin','Eystein','Faroe','Grettir','Hlif','Ingigerd','Jorund','Kjell','Ljot','Modolf','Naddodd','Orming','Raud','Sverting','Thjodolf','Vagn','Alrek','Borgar','Diarf','Erlend','Frodi','Gunnlaug','Hlodvir','Ingolf','Ketilbjorn','Lopt','Mardoll','Nefsjold','Ospak','Ref','Skarfr','Thorgeir','Vak','Yngvi','Aslaug','Brak','Djuplaug','Eyvind','Finnbogi','Gjafvaldr','Hrafn','Ingvar','Kjartan','Lothar','Muni','Nefari','Ofeigr','Runolf','Skuli','Thorkel','Valgard','Aurvandil','Bolli','Droplaug','Eyja','Finnvid','Gjaflaug','Hrolf','Ingi','Kjallak','Loðinn','Moldi','Narf','Oddleif','Reidar','Skard','Thormod','Vebjorn','Aðalsteinn','Bárðr','Dúrnir','Eilífr','Folkvir','Geirmundr','Hallvard','Ingibjorg','Kjarr','Ljótólfr','Manni','Nærfi','Ormarr','Rauðr','Sigrún','Þórlákr','Vígdís','Agnar','Bjarn','Dagr','Eik','Finnr','Grímnir','Hákon','Ísleif','Jökull','Kári','Lambi','Mörðr','Njörðr','Óláfr','Reifnir','Skjöldr','Þórðr','Vík','Alrek','Berg','Dórdís','Erlingr','Fjalar','Grettir','Hákon','Ívarr','Jórunn','Knútr','Loptr','Máni','Nari','Óttarr','Rúrik','Suni','Þórarinn','Vigmundr','Asgerðr','Búi','Dýr','Eyvindr','Finnr','Gunnólfr','Hjálmarr','Ísleifr','Jarl','Kolr','Loptr','Már','Náttfari','Óðr','Rannveig','Skarfr','Þórdís','Vífill','Aðalráðr','Bjarngrímr','Dufniall','Eysteinn','Flosi','Gróa','Hallfríðr','Ímnr','Jökul','Kolbjörn','Ljótr','Már','Níðhöggr','Óláfr','Ragnhildr','Sigrún','Þórey','Völsungr','Arnór','Bjarm','Dúfa','Erla','Fjörgyn','Gjúki','Hálfdan','Ívar','Jarl','Kveldúlf','Læs','Magnús','Nátt','Óblauðr','Rúna','Skúli','Þór','Vé','Alvíss','Búi','Dáinn','Eiríkr','Fáfnir','Grímnir','Hákon','Ívar','Jökul','Kári','Lopt','Máni','Njáll','Ólaf','Rán','Skadi','Þórr','Víðarr','Alrek','Bard','Dag','Eik','Finn','Grim','Hak','Ior','Jor','Kol','Lof','Mar','Nar','Otr','Rae','Ska','Tor','Val','Arn','Bj','Dy','Ey','Fa','Ge','Hl','In','Jo','Ka','Le','Mo','Na','Or','Ro','Sk','Th','Va','A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'];

const GAMES = IN_HOUSE_GAMES;

const GOLD = '#d4a017';
const WIN_GREEN = '#22c55e';
const LOSS_RED = '#ef4444';
const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Round to nearest multiple of 5 so amounts always end in 0 or 5
// (e.g. 25, 50, 105, 220, 540, 860, 1000).
function roundTo5(v) { return Math.round(v / 5) * 5; }

// Deposit / withdraw: whole-number amounts ending in 0 or 5.
function depositAmount() {
  if (Math.random() < 0.18) return roundTo5(rand(1100, 2500));
  return roundTo5(rand(5, 1000));
}
function withdrawAmount() {
  return roundTo5(rand(5, 1000));
}
// Staked amount — whole number ending in 0 or 5 (like a real money amount).
function stackedAmount() {
  return roundTo5(rand(5, 1000));
}
// Claimed profit — one-decimal float (e.g. 56.5, 80.4, 408.8).
function claimedAmount() {
  const r = Math.random();
  if (r < 0.97) return rand(0.5, 50).toFixed(1);   // almost always under $50
  if (r < 0.998) return rand(50, 150).toFixed(1);
  return rand(150, 400).toFixed(1);
}
// Game wins: two-decimal floats — mostly small ($0.02–$5), with higher
// amounts showing progressively less often. $100–$5000 appears rarely;
// $5000–$50000 is extremely rare (~1 in 1000 messages).
function winAmount() {
  const r = Math.random();
  if (r < 0.82) return rand(0.02, 2).toFixed(2);       // mostly under $2
  if (r < 0.94) return rand(2, 5).toFixed(2);
  if (r < 0.98) return rand(5, 20).toFixed(2);         // medium wins
  if (r < 0.996) return rand(20, 50).toFixed(2);       // still under $50
  if (r < 0.9995) return rand(50, 300).toFixed(2);     // very rare above $50
  return rand(300, 2000).toFixed(2);                   // ~1 in 2000
}

// Build a feed with unique names (shuffled) so the same user/message never
// repeats within a batch.
function buildFeed(n = 26) {
  const names = [...NAMES, ...LOCALE_NAMES].sort(() => Math.random() - 0.5);
  const items = [];
  for (let i = 0; i < n; i++) {
    const name = names[i % names.length];
    const r = Math.random();
    if (r < 0.04) items.push({ icon: '↓', text: `${name} deposited $${depositAmount()}` });
    else if (r < 0.07) items.push({ icon: '↑', text: `${name} withdrew $${withdrawAmount()}` });
    else if (r < 0.11) items.push({ icon: '⛏', text: `${name} stacked $${stackedAmount()}` });
    else if (r < 0.16) items.push({ icon: '✓', text: `${name} claimed $${claimedAmount()}`, tone: 'win' });
    else if (r < 0.45) {
      // In-house games — wins and losses (losses slightly more frequent)
      const g = pick(GAMES);
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${winAmount()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${jiliLoss()}`, tone: 'loss' });
    }
    else if (r < 0.62) {
      // JILI provider games — wins and losses
      const g = pickJiliGame();
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${jiliWin()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${jiliLoss()}`, tone: 'loss' });
    }
    else if (r < 0.8) {
      // PG SOFT provider games — wins and losses
      const g = pickPgGame();
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${pgWin()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${pgLoss()}`, tone: 'loss' });
    }
    else if (r < 0.9 && hasEndoGames) {
      // Endorphina provider games — wins and losses
      const g = pickEndoGame();
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${pgWin()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${pgLoss()}`, tone: 'loss' });
    }
    else if (hasWgGames) {
      // WG provider games — wins and losses
      const g = pickWgGame();
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${jiliWin()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${jiliLoss()}`, tone: 'loss' });
    } else {
      const g = pickPgGame();
      if (Math.random() < 0.35) items.push({ icon: '★', text: `${name} won on ${g} $${pgWin()}`, tone: 'win' });
      else items.push({ icon: '✖', text: `${name} lost on ${g} -$${pgLoss()}`, tone: 'loss' });
    }
  }
  return items;
}

function LiveTicker() {
  const [feed, setFeed] = useState(() => buildFeed(26));
  // A new feed has a different total width, so swapping it mid-scroll makes the
  // marquee visibly jump. Instead we swap ONLY at the moment the animation loops
  // back to its start, so the change is invisible and the motion stays smooth.
  const onIteration = () => setFeed(buildFeed(26));

  const Row = ({ k }) => (
    <div className="flex items-center gap-6 px-6 shrink-0" key={k}>
      {feed.map((it, i) => {
        const c = it.tone === 'win' ? WIN_GREEN : it.tone === 'loss' ? LOSS_RED : GOLD;
        return (
          <span key={i} className="flex items-center gap-1.5 whitespace-nowrap text-[12px] font-bold italic" style={{ color: c, fontFamily: 'Georgia, serif' }}>
            <span style={{ color: c, opacity: 0.85 }}>{it.icon}</span>
            {it.text}
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-none mx-auto px-4 mt-3">
      <div
        className="relative rounded-full overflow-hidden flex items-center"
        style={{ background: 'linear-gradient(90deg, rgba(10,2,18,0.97) 0%, rgba(52,8,80,0.95) 50%, rgba(10,2,18,0.97) 100%)', border: `1px solid rgba(247,201,74,0.55)`, boxShadow: '0 0 16px rgba(255,170,40,0.22), 0 3px 12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,225,150,0.16)' }}
      >
        <span className="flex items-center gap-1.5 justify-center shrink-0 pl-3 pr-2" style={{ color: GOLD }}>
          <Volume2 className="w-4 h-4" />
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#22e06b', boxShadow: '0 0 6px rgba(34,224,107,0.9)' }} />
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex w-max" onAnimationIteration={onIteration} style={{ animation: 'liveMarquee 25s linear infinite', willChange: 'transform', backfaceVisibility: 'hidden' }}>
            <Row k="a" />
            <Row k="b" />
          </div>
        </div>
        <span className="flex items-center justify-center w-9 h-9 shrink-0 mr-1" style={{ color: GOLD }}>
          <Mail className="w-4 h-4" />
        </span>
      </div>
    </div>
  );
}

// Memoized so the home banner rotating above it never re-renders the ticker
// (re-renders were restarting the marquee and causing the "jolt" effect).
export default React.memo(LiveTicker);