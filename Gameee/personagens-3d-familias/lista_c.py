T=[('Caracol',[('caracol1','Caracol 1',('5.png',5,135,146,245),0),('caracol2','Caracol 2',('5.png',152,95,322,245),0),('caracol3','Caracol 3',('5.png',338,42,562,248),('5.png',573,118,661,208))]),
('Lagarto',[('lagarto1','Lagarto 1',('6.webp',45,85,245,228),0),('lagarto2','Lagarto 2',('6.webp',298,62,568,242),0),('lagarto3','Lagarto 3',('6.webp',632,3,975,242),('6.webp',1044,50,1262,205))]),
('Lesma',[('lesma1','Lesma 1',('6.webp',62,312,238,432),0),('lesma2','Lesma 2',('6.webp',298,272,564,438),0),('lesma3','Lesma 3',('6.webp',628,243,974,458),('6.webp',1044,275,1262,428))]),
('Salamandra',[('fogo1','Salamandra 1',('8.webp',47,325,188,452),0),('fogo2','Salamandra 2',('8.webp',240,298,432,458),0),('fogo3','Salamandra 3',('8.webp',488,283,738,462),0),('fogo4','Salamandra 4',('8.webp',778,243,1042,477),('8.webp',1104,299,1258,441))]),
('Pássaro',[('passaro1','Pássaro 1',('6.webp',84,528,222,688),0),('passaro2','Pássaro 2',('6.webp',297,478,537,695),0),('passaro3','Pássaro 3',('6.webp',605,455,980,699),('6.webp',1046,510,1259,664))]),
('Caranguejo',[('carangueijo1','Caranguejo 1',('7.webp',58,95,226,242),0),('carangueijo2','Caranguejo 2',('7.webp',318,46,552,244),0),('carangueijo3','Caranguejo 3',('7.webp',634,12,951,248),('7.webp',1043,67,1237,229))]),
('Gárgula',[('gargula1','Gárgula 1',('7.webp',56,318,226,476),0),('gargula2','Gárgula 2',('7.webp',309,296,549,482),0),('gargula3','Gárgula 3',('7.webp',639,259,948,489),('7.webp',1043,297,1237,458))]),
('Mariposa',[('mariposa1','Mariposa 1',('7.webp',64,553,218,696),0),('mariposa2','Mariposa 2',('7.webp',318,522,541,701),0),('mariposa3','Mariposa 3',('7.webp',640,494,948,714),('7.webp',1044,527,1236,686))]),
('Preguiça',[('preguica1','Preguiça 1',('8.webp',312,39,433,234),0),('preguica2','Preguiça 2',('8.webp',514,21,789,240),('8.webp',1102,70,1258,213))]),
('Mergulhador',[('mergulho1','Mergulhador 1',('9.png',82,73,242,232),0),('mergulho2','Mergulhador 2',('9.png',339,23,627,255),('9.png',940,53,1129,227))]),
('Origami',[('origami1','Gato',('10.png',28,73,189,206),0),('origami2','Beija-flor',('10.png',300,8,456,148),('10.png',1057,69,1138,143)),('origami3','Besouro',('10.png',604,31,798,140),('10.png',1143,69,1238,140)),('origami4','Raposa',('10.png',463,115,621,246),('10.png',1057,148,1141,215)),('origami5','Dragão',('10.png',763,101,963,246),('10.png',1141,143,1238,217))]),
('Camaleão',[('camaleao1','Camaleão 1',('11.png',25,88,145,219),0),('camaleao2','Camaleão 2',('11.png',205,92,395,226),0),('camaleao3','Camaleão 3',('11.png',452,53,699,226),0),('camaleao4','Camaleão 4',('11.png',724,6,1031,244),('11.png',1071,53,1262,225))])]
import re
M=open('palco_c.js',encoding='utf-8').read()
V=set()
for m in re.findall(r"from'\./(\w+)\.js'",M):
    V|=set(re.findall(r'export function (\w+)|export const (\w+)=\(\)=>',open(m+'.js',encoding='utf-8').read()) and [a or b for a,b in re.findall(r'export function (\w+)|export const (\w+)=\(\)=>',open(m+'.js',encoding='utf-8').read())])
L=[(n,[f for f in F if f[0] in V]) for n,F in T];L=[x for x in L if x[1]]
