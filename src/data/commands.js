export const categories = [
  { id: 'system', label: 'Activación y Sistema', short: 'Sistema', icon: 'Monitor' },
  { id: 'climate', label: 'Climatización (Aire Acondicionado)', short: 'Climatización', icon: 'Snowflake' },
  { id: 'windows', label: 'Ventanas y Techo Panorámico', short: 'Ventanas y techo', icon: 'PanelsTopLeft' },
  { id: 'comfort', label: 'Asientos y Confort', short: 'Asientos', icon: 'Armchair' },
  { id: 'vehicle', label: 'Cámaras, Carrocería y Conducción', short: 'Vehículo y cámaras', icon: 'CarFront' },
  { id: 'lights', label: 'Luces', short: 'Luces', icon: 'Lightbulb' },
  { id: 'media', label: 'Audio y Multimedia', short: 'Multimedia', icon: 'Music2' },
];

// Optional equipment is configured by the owner, never inferred from a market name.
export const equipment = [
  { id: 'sunroof', label: 'Techo corredizo' }, { id: 'shade', label: 'Cortina de techo' },
  { id: 'ventilation', label: 'Asientos ventilados' }, { id: 'heatedSeats', label: 'Asientos calefactados' },
  { id: 'heatedWheel', label: 'Volante calefactado' }, { id: 'camera360', label: 'Cámara 360° / 3D' },
  { id: 'photo', label: 'Fotografía con cámara' }, { id: 'trunk', label: 'Maletero eléctrico' },
  { id: 'chargeDoor', label: 'Tapa de carga motorizada' }, { id: 'mirrors', label: 'Espejos plegables eléctricos' },
  { id: 'wireless', label: 'Carga inalámbrica' }, { id: 'ambient', label: 'Iluminación ambiental' },
  { id: 'purifier', label: 'Purificador de aire' },
];
export const models = [
  { id: 'yuan-up', name: 'Yuan Up', chinese: '元 UP', type: 'SUV compacto', color: '#67e8f9' },
  { id: 'dolphin-fashion', name: 'Dolphin Fashion Edition', chinese: '海豚', type: 'Hatchback eléctrico', color: '#a5b4fc' },
  { id: 'yuan-pro', name: 'Yuan Pro', chinese: '元 Pro', type: 'SUV eléctrico', color: '#6ee7b7' },
  { id: 'dolphin-mini', name: 'Dolphin Mini', chinese: '海鸥', type: 'Compacto urbano', color: '#fda4af' },
];

const rows = {
  system: [
    ['Hola Xiao Di','你好，小迪','Nǐ hǎo, Xiǎo Dí','Ni jao Siao Di','hola activar asistente despertar'],
    ['Volver a la pantalla de inicio','返回主页','Fǎnhuí zhǔyè','Fan-jui yu-ye','home principal volver'],
    ['Girar la pantalla','旋转屏幕','Xuánzhuǎn píngmù','Suan-yuan ping-mu','rotar horizontal vertical'],
    ['Apagar la pantalla','关闭屏幕','Guānbì píngmù','Guan-bi ping-mu','display apagar'],
    ['Encender la pantalla','打开屏幕','Dǎkāi píngmù','Da-kai ping-mu','display encender'],
    ['Modo oscuro / nocturno','切换深色模式','Qiēhuàn shēnsè móshì','Chie-juan shen-se mo-shi','noche oscuro tema'],
    ['Modo claro / diurno','切换浅色模式','Qiēhuàn qiǎnsè móshì','Chie-juan chian-se mo-shi','dia claro tema'],
    ['Subir brillo de pantalla','调高屏幕亮度','Tiáogāo píngmù liàngdù','Tiao-gao ping-mu liang-du','luminosidad aumentar'],
    ['Bajar brillo de pantalla','调低屏幕亮度','Tiáodī píngmù liàngdù','Tiao-di ping-mu liang-du','luminosidad disminuir'],
    ['Tomar una captura de pantalla','截屏','Jiépíng','Yie-ping','screenshot capturar'],
    ['Abrir ajustes del vehículo','打开车辆设置','Dǎkāi chēliàng shèzhì','Da-kai che-liang she-yi','configuracion ajustes coche'],
  ],
  climate: [
    ['Encender aire acondicionado','打开空调','Dǎkāi kōngtiáo','Da-kai kong-tiao','ac clima prender'],
    ['Apagar aire acondicionado','关闭空调','Guānbì kōngtiáo','Guan-bi kong-tiao','ac clima apagar'],
    ['Subir la temperatura','调高温度','Tiáogāo wēndù','Tiao-gao uen-du','calor caliente aumentar'],
    ['Bajar la temperatura','调低温度','Tiáodī wēndù','Tiao-di uen-du','frio enfriar disminuir'],
    ['Poner aire a 20 grados','空调调到20度','Kōngtiáo tiáodào èrshí dù','Kong-tiao tiao-dao er-shi du','temperatura veinte'],
    ['Poner aire a 22 grados','空调调到22度',"Kōngtiáo tiáodào èrshí'èr dù",'Kong-tiao tiao-dao er-shi-er du','temperatura veintidos'],
    ['Subir velocidad del ventilador','调大风量','Tiáodà fēngliàng','Tiao-da feng-liang','aire potencia aumentar'],
    ['Bajar velocidad del ventilador','调小风量','Tiáoxiǎo fēngliàng','Tiao-siao feng-liang','aire potencia disminuir'],
    ['Encender aire frío (A/C)','打开制冷','Dǎkāi zhìlěng','Da-kai yi-leng','refrigeracion enfriar'],
    ['Activar modo automático','打开自动空调','Dǎkāi zìdòng kōngtiáo','Da-kai zi-dong kong-tiao','auto clima'],
    ['Activar recirculación interna','打开内循环','Dǎkāi nèixúnhuán','Da-kai nei-sun-juan','recircular interior'],
    ['Activar aire exterior','打开外循环','Dǎkāi wàixúnhuán','Da-kai uai-sun-juan','ventilar exterior'],
    ['Desempañador delantero','打开前除霜','Dǎkāi qián chúshuāng','Da-kai chian chu-shuang','parabrisas vaho hielo'],
    ['Desempañador trasero','打开后除霜','Dǎkāi hòu chúshuāng','Da-kai jou chu-shuang','luneta vaho hielo'],
    ['Encender purificador de aire','打开空气净化','Dǎkāi kōngqì jìnghuà','Da-kai kong-chi ying-jua','limpiar filtro pm25','purifier'],
  ],
  windows: [
    ['Abrir ventana del conductor','打开主驾车窗','Dǎkāi zhǔjià chēchuāng','Da-kai yu-yia che-chuang','vidrio conductor bajar'],
    ['Cerrar ventana del conductor','关闭主驾车窗','Guānbì zhǔjià chēchuāng','Guan-bi yu-yia che-chuang','vidrio conductor subir'],
    ['Abrir ventana del copiloto','打开副驾车窗','Dǎkāi fùjià chēchuāng','Da-kai fu-yia che-chuang','vidrio pasajero'],
    ['Abrir todas las ventanas','打开所有车窗','Dǎkāi suǒyǒu chēchuāng','Da-kai suo-you che-chuang','vidrios bajar todos'],
    ['Cerrar todas las ventanas','关闭所有车窗','Guānbì suǒyǒu chēchuāng','Guan-bi suo-you che-chuang','vidrios subir todos'],
    ['Abrir ventanas a la mitad','车窗打开一半','Chēchuāng dǎkāi yībàn','Che-chuang da-kai i-ban','vidrio medio mitad'],
    ['Abrir ventana para ventilar','车窗透个气','Chēchuāng tòu gè qì','Che-chuang tou ge chi','ventilacion vidrios'],
    ['Abrir techo corredizo (sunroof)','打开天窗','Dǎkāi tiānchuāng','Da-kai tian-chuang','techo panoramico solar','sunroof'],
    ['Cerrar techo corredizo','关闭天窗','Guānbì tiānchuāng','Guan-bi tian-chuang','techo panoramico solar','sunroof'],
    ['Abrir cortina del techo','打开遮阳帘','Dǎkāi zhēyánglián','Da-kai ye-yang-lian','persiana parasol','shade'],
    ['Cerrar cortina del techo','关闭遮阳帘','Guānbì zhēyánglián','Guan-bi ye-yang-lian','persiana parasol','shade'],
  ],
  comfort: [
    ['Encender ventilación asiento conductor','打开主驾座椅通风','Dǎkāi zhǔjià zuòyǐ tōngfēng','Da-kai yu-yia zuo-i tong-feng','sillon enfriar','ventilation'],
    ['Apagar ventilación asiento conductor','关闭主驾座椅通风','Guānbì zhǔjià zuòyǐ tōngfēng','Guan-bi yu-yia zuo-i tong-feng','sillon ventilado','ventilation'],
    ['Encender calefacción asiento conductor','打开主驾座椅加热','Dǎkāi zhǔjià zuòyǐ jiārè','Da-kai yu-yia zuo-i yia-re','sillon calentar','heatedSeats'],
    ['Apagar calefacción asiento conductor','关闭主驾座椅加热','Guānbì zhǔjià zuòyǐ jiārè','Guan-bi yu-yia zuo-i yia-re','sillon calor','heatedSeats'],
    ['Encender calefacción del volante','打开方向盘加热','Dǎkāi fāngxiàngpán jiārè','Da-kai fang-siang-pan yia-re','calentar direccion','heatedWheel'],
  ],
  vehicle: [
    ['Abrir cámara 360 grados','打开全景影像','Dǎkāi quánjǐng yǐngxiàng','Da-kai chuan-ying ing-siang','camara panoramica estacionar','camera360'],
    ['Cerrar cámara 360 grados','关闭全景影像','Guānbì quánjǐng yǐngxiàng','Guan-bi chuan-ying ing-siang','camara panoramica','camera360'],
    ['Cambiar a vista 3D','切换3D视图','Qiēhuàn 3D shìtú','Chie-juan 3D shi-tu','camara tres dimensiones','camera360'],
    ['Tomar foto con cámara del auto','拍张照片','Pāi zhāng zhàopiàn','Pai yang yao-pian','fotografia capturar','photo'],
    ['Abrir maletero / cajuela','打开后备箱','Dǎkāi hòubèixiāng','Da-kai jou-bei-siang','baul porton','trunk'],
    ['Cerrar maletero / cajuela','关闭后备箱','Guānbì hòubèixiāng','Guan-bi jou-bei-siang','baul porton','trunk'],
    ['Abrir tapa de carga','打开充电口盖','Dǎkāi chōngdiànkǒu gài','Da-kai chong-dian-kou gai','puerto bateria cargar','chargeDoor'],
    ['Plegar espejos retrovisores','折叠后视镜','Zhédié hòushìjìng','Ye-die jou-shi-ying','cerrar espejos','mirrors'],
    ['Desplegar espejos retrovisores','展开后视镜','Zhǎnkāi hòushìjìng','Yan-kai jou-shi-ying','abrir espejos','mirrors'],
    ['Activar carga inalámbrica','打开无线充电','Dǎkāi wúxiàn chōngdiàn','Da-kai u-sian chong-dian','cargar celular qi','wireless'],
  ],
  lights: [
    ['Encender luces de lectura','打开阅读灯','Dǎkāi yuèdúdēng','Da-kai yue-du-deng','lampara interior'],
    ['Apagar luces de lectura','关闭阅读灯','Guānbì yuèdúdēng','Guan-bi yue-du-deng','lampara interior'],
    ['Encender luz ambiental','打开氛围灯','Dǎkāi fēnwéidēng','Da-kai fen-uei-deng','iluminacion ambiente','ambient'],
    ['Apagar luz ambiental','关闭氛围灯','Guānbì fēnwéidēng','Guan-bi fen-uei-deng','iluminacion ambiente','ambient'],
    ['Cambiar color de luz ambiental a azul','氛围灯调成蓝色','Fēnwéidēng tiáochéng lánsè','Fen-uei-deng tiao-cheng lan-se','iluminacion ambiente color','ambient'],
  ],
  media: [
    ['Subir volumen','音量调大','Yīnliàng tiáodà','In-liang tiao-da','sonido aumentar fuerte'],
    ['Bajar volumen','音量调小','Yīnliàng tiáoxiǎo','In-liang tiao-siao','sonido disminuir suave'],
    ['Silenciar audio (Mute)','静音','Jìngyīn','Ying-in','mutear silencio'],
    ['Activar sonido (Unmute)','取消静音','Qǔxiāo jìngyīn','Chiu-siao ying-in','desmutear audio'],
    ['Reproducir música','播放音乐','Bōfàng yīnyuè','Bo-fang in-yue','play canciones'],
    ['Pausar música','暂停播放','Zàntíng bōfàng','Zan-ting bo-fang','pause detener'],
    ['Siguiente canción','下一首','Xià yī shǒu','Sia i shou','pista saltar siguiente'],
    ['Canción anterior','上一首','Shàng yī shǒu','Shang i shou','pista volver anterior'],
    ['Abrir Bluetooth','打开蓝牙','Dǎkāi lányá','Da-kai lan-ya','conectar telefono emparejar'],
  ],
};

// One pictogram per command; indicators distinguish opposite actions.
const commandVisuals = {
  system: [ ['Mic'], ['House'], ['RotateCw'], ['MonitorOff'], ['Monitor'], ['Moon'], ['Sun'], ['SunMedium', 'plus'], ['SunMedium', 'minus'], ['ScanLine'], ['Settings2'] ],
  climate: [ ['Snowflake', 'on'], ['Snowflake', 'off'], ['Thermometer', 'up'], ['Thermometer', 'down'], ['Thermometer', '20°'], ['Thermometer', '22°'], ['Fan', 'plus'], ['Fan', 'minus'], ['Snowflake'], ['RefreshCw'], ['RefreshCw', 'in'], ['Wind', 'in'], ['Waves', 'front'], ['Waves', 'rear'], ['ShieldCheck'] ],
  windows: [ ['PanelsTopLeft', 'down'], ['PanelsTopLeft', 'up'], ['PanelsTopLeft', 'passenger'], ['PanelsTopLeft', 'all-down'], ['PanelsTopLeft', 'all-up'], ['PanelsTopLeft', '½'], ['Wind'], ['PanelTopOpen'], ['PanelTopClose'], ['Sun', 'open'], ['Sun', 'close'] ],
  comfort: [ ['Armchair', 'air'], ['Armchair', 'off'], ['Armchair', 'heat'], ['Armchair', 'off'], ['CircleGauge', 'heat'] ],
  vehicle: [ ['View', 'on'], ['CameraOff'], ['Box', '3D'], ['Camera'], ['Luggage', 'up'], ['Luggage', 'down'], ['PlugZap', 'open'], ['FoldHorizontal'], ['UnfoldHorizontal'], ['BatteryCharging'] ],
  lights: [ ['BookOpen', 'on'], ['BookOpen', 'off'], ['Lightbulb'], ['LightbulbOff'], ['Palette'] ],
  media: [ ['Volume2', 'plus'], ['Volume1', 'minus'], ['VolumeX'], ['Volume2'], ['Music2'], ['Pause'], ['SkipForward'], ['SkipBack'], ['Bluetooth'] ],
};

export const commands = Object.entries(rows).flatMap(([category, items]) => items.map(([action, chinese, pinyin, phonetic, tags, requires], index) => ({
  id: `${category}-${index + 1}`, category, action, chinese, pinyin, phonetic, tags: tags.split(' '), requires: requires || null,
  icon: commandVisuals[category][index][0], indicator: commandVisuals[category][index][1] || null,
})));

export const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function matchesSearch(command, query) {
  const text = normalize([command.action, command.chinese, command.pinyin, command.phonetic, ...command.tags].join(' '));
  return normalize(query).trim().split(/\s+/).every(word => text.includes(word));
}
