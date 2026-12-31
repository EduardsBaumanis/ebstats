// Fixed geographic reference names from plate 33. The date-specific labels are
// supplied separately. Coordinates follow the same quarter-resolution grid.
const reference = [
 [157,191,1,'Stockholm'],[725,83,2,'Helsingfors'],[1160,104,1,'St. Petersburg'],
 [708,197,2,'Reval'],[878,372,2,'Dorpat'],[690,367,3,'Pernau','W'],
 [992,200,3,'Narwa'],[1019,455,2,'Pskow'],[519,382,3,'Arensburg'],
 [378,786,2,'Memel','W'],[580,759,3,'Schawli'],[631,926,2,'Kowno'],
 [763,963,1,'Wilna'],[313,948,1,'Königsberg'],[130,994,2,'Danzig'],
 [340,1347,1,'Warschau','W'],[213,1697,2,'Krakau'],[980,1086,1,'Minsk'],
 [1210,864,2,'Witebsk'],[1398,912,2,'Smolensk','W'],[1301,1630,1,'Kiew','W'],
 [629,1747,2,'Lemberg'],[603,1380,2,'Brest-Litowsk'],[1268,326,2,'Nowgorod','W'],
 [129,100,3,'Upsala'],[507,34,3,'Åbo'],[1110,101,4,'Kronstadt','W'],
 [1225,93,4,'Schlüsselburg'],[1326,66,4,'Neu-Ladoga'],[878,215,4,'Wesenberg'],
 [977,261,4,'Gdow'],[780,371,4,'Fellin','W'],[607,278,4,'Hapsal'],
 [911,425,4,'Werro'],[971,433,4,'Petschory'],[1011,508,4,'Ostrow'],
 [1080,601,4,'Opotschka'],[1138,732,4,'Newel'],[1228,680,3,'Weliki Luki'],
 [1331,642,4,'Toropetz'],[1080,824,3,'Polozk'],[1002,774,4,'Drissa'],
 [856,887,4,'Swenzjany'],[833,799,4,'Nowo-Alexandrowsk','W'],
 [475,744,4,'Telsche'],[445,894,3,'Tilsit'],[675,792,3,'Ponewjesh'],
 [546,750,4,'Kurschany'],[740,861,4,'Wilkomir'],[808,767,4,'Rakischki'],
 [362,927,4,'Labiau'],[205,1029,3,'Elbing'],[188,1047,4,'Marienburg'],
 [116,1206,3,'Thorn'],[134,1133,4,'Graudenz'],[180,1416,3,'Lodz'],
 [64,1388,4,'Kalisch'],[200,1478,4,'Petrokow'],[115,1659,4,'Kattowitz'],
 [335,1483,3,'Radom'],[291,1566,4,'Kielce'],[488,1515,3,'Lublin'],
 [326,1708,4,'Tarnow'],[421,1711,4,'Rzeszow'],[505,1718,4,'Jaroslau'],
 [510,1756,4,'Przemysl'],[537,1581,4,'Zamosc'],[460,1370,4,'Siedlce'],
 [555,1210,3,'Bjelostok'],[622,1124,3,'Grodno'],[504,1064,4,'Suwalki'],
 [230,1307,4,'Plozk'],[453,1214,4,'Lomsha'],[650,1086,4,'Druskeniki'],
 [666,994,4,'Olita'],[761,1091,4,'Lida'],[811,1141,4,'Nowogrudok'],
 [770,1217,4,'Slonim'],[667,1373,4,'Kobrin'],[842,1375,3,'Pinsk'],
 [995,1208,4,'Sluzk'],[1146,1201,3,'Bobruisk'],[1241,1071,3,'Mohilew'],
 [1243,971,4,'Orscha'],[1063,1024,4,'Borissow'],[1326,1304,3,'Gomel'],
 [1159,1377,4,'Mosyr'],[1369,1452,3,'Tschernigow','W'],[1116,1671,3,'Shitomir'],
 [1103,1728,3,'Berditschew'],[1001,1764,4,'Starokonstantinow'],
 [939,1611,4,'Nowograd Wolynsk'],[859,1613,4,'Rowno'],[768,1600,4,'Luzk'],
 [810,1655,4,'Dubno'],[705,1524,4,'Kowel'],[834,1720,4,'Kremenez'],
 [763,1704,4,'Brody'],[794,1797,4,'Tarnopol'],[671,1877,4,'Stanislau'],
 [1102,1840,3,'Winniza'],[944,1813,4,'Proskurow'],[881,1915,4,'Kamenez-Podolsk']
];

// Selected corridors, following the original where printed. Coordinates between
// towns describe connections only. See README for the opening dates.
const rail = [
 [1845,'Warszawa – Grodzisk','M340 1347L323 1353 299 1369'],
 [1862,'Pēterburga – Rītupe','M1160 104L1151 164 1139 297 1019 455 1011 508 988 576'],
 [1860,'Rītupe – Daugavpils','M988 576L970 620 953 642 940 666 925 698 892 735 868 769'],
 [1861,'Rīga – Daugavpils','M655 600L675 607 693 615 710 626 728 634 739 637 758 644 768 644 791 650 799 650 809 668 826 678 838 698 848 730 868 769'],
 [1862,'Daugavpils – Viļņa – Varšava','M868 769L854 799 830 834 821 875 763 963 738 969 713 1040 622 1124 555 1210 529 1219 486 1261 414 1309 340 1347'],
 [1862,'Helsingfors – Hämeenlinna','M725 83L718 52 710 1'],
 [1866,'Daugavpils – Indra','M868 769L882 761 898 761 922 763 929 764 962 766'],
 [1868,'Indra – Polocka – Vitebska','M962 766L991 771 1024 798 1080 824 1138 844 1210 864'],
 [1868,'Warszawa – Siedlce – Brest','M340 1347L400 1356 460 1370 516 1368 587 1379 603 1380'],
 [1868,'Torņkalns – Jelgava','M649 606L651 619 639 626 618 645'],
 [1870,'Paldiski – Tallinn – Narva – Gatchina','M650 214L670 218 708 197 761 210 816 227 849 211 890 204 992 200 1049 188 1091 177 1151 164'],
 [1871,'Liepāja – Vaiņode','M375 657L390 654 406 660 415 671 428 672 443 674 455 680'],
 [1872,'Rīga – Mīlgrāvis','M655 600L654 585'],
 [1873,'Rīga – Bolderāja','M655 600L649 606 644 604 644 583'],
 [1873,'Radvilišķi – Grīva','M866 774L850 758 818 756 792 753 766 764 722 783 687 790 628 796 601 781'],
 [1873,'Jelgava – Reņģe','M618 645L611 649 588 655 568 670 544 674 522 686'],
 [1877,'Rīga – Tukums','M649 606L641 598 633 597 617 598 608 598 599 593 584 590 569 593'],
 [1889,'Rīga – Valka','M655 600L665 588 684 580 706 566 718 564 738 555 748 553 754 540 766 532 768 500 787 488 801 487 816 465'],
 [1897,'Valka – Rūjiena – Ipiķi','M816 465L789 451 772 450 760 447 748 430 746 422',true],
 [1900,'Liepāja – Aizpute','M375 657L390 654 405 648 417 647 431 629',true],
 [1901,'Tukums – Ventspils','M569 593L551 580 542 562 522 555 500 550 482 536 455 528 431 518'],
 [1901,'Krustpils – Zilupe','M809 668L841 669 866 664 904 660 940 666 974 659 995 667 1012 681'],
 [1902,'Abrene – Sita','M988 576L955 572 930 565 912 568'],
 [1903,'Valka – Pļaviņas','M816 465L846 472 865 486 879 502 912 520 902 541 885 560 866 578 842 609 815 640 797 651',true],
 [1904,'Tukums – Jelgava – Krustpils','M569 593L575 618 618 645 658 643 699 648 732 647 761 648 793 650 809 668']
];
module.exports={reference,rail};

// Additional readings on sheets extending beyond the Latvian provinces.
// Indexed by publication year. These are spelling variants, not claims that
// the respective municipality changed its official name during the period.
module.exports.readings = {
  1804:{Reval:'Revel',Pskow:'Pskov',Kiew:'Kiev',Polozk:'Polotsk',Witebsk:'Vitebsk',Wilna:'Wilna'},
  1812:{Pskow:'Pskov',Pernau:'Pernau',Dorpat:'Derpt',Narwa:'Narva',Arensburg:'Arensbourg',
    Polozk:'Polotzk',Hapsal:'Hapsal',Kronstadt:'Kronstat',Schawli:'Shavli'},
  1818:{Polozk:'Polotsk',Witebsk:'Vitepsk'},
  1841:{Reval:'Revel',Pskow:'Pskov',Dorpat:'Derpt',Warschau:'Varsovie',Kiew:'Kiev',Wilna:'Vilna',
    Witebsk:'Vitebsk',Tschernigow:'Tchernigov',Polozk:'Polotzk',Nowgorod:'Novgorod',Hapsal:'Hapsel',
    Narwa:'Narva',Schawli:'Schawle',Bjelostok:'Bialostok',Dubno:'Doubno',Rowno:'Rowno',
    Luzk:'Loutsk',Winniza:'Vinnitza',Stanislau:'Stanislavov',Slonim:'Slonim',Shitomir:'Jitomir'},
  1875:{Warschau:'Warsaw',Krakau:'Cracow',Danzig:'Dantzic',Witebsk:'Vitebsk',Polozk:'Polotsk',
    Pskow:'Pskov',Tschernigow:'Tchernigov',Plozk:'Plock',Gomel:'Gomel'},
  1898:{Dorpat:'Dorpat (Jurjew)'}
};
