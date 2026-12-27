import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowRight, BookOpen, CarFront, Check, ChevronDown, CircleHelp, Headphones, LayoutGrid, Mic, Search, Settings2, ShieldCheck, Star, WifiOff, X, Zap } from 'lucide-react';
import { categories, commands, equipment, matchesSearch, models } from './data/commands';
import { useSpeech } from './hooks/useSpeech';
import { useStoredState } from './hooks/useStoredState';
import CommandCard from './components/CommandCard';
import AudioControls from './components/AudioControls';
import { CarIllustration, CategoryIcon } from './components/Icons';

export default function App() {
  const [modelId, setModelId] = useStoredState('xiaodi-model', 'yuan-up', v => models.some(m => m.id === v));
  const [favorites, setFavorites] = useStoredState('xiaodi-favorites', {}, v => v && typeof v === 'object' && !Array.isArray(v));
  const [equipmentByModel, setEquipment] = useStoredState('xiaodi-equipment', {}, v => v && typeof v === 'object' && !Array.isArray(v));
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [tab, setTab] = useState('all');
  const [driving, setDriving] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [online, setOnline] = useState(navigator.onLine);
  const [onlyEquipped, setOnlyEquipped] = useState(false);
  const [quick, setQuick] = useStoredState('xiaodi-quick-view', false, v => typeof v === 'boolean');
  const dialogRef = useRef(null);
  const speech = useSpeech();
  const model = models.find(m => m.id === modelId);
  const saved = Array.isArray(favorites[modelId]) ? favorites[modelId] : [];
  const selectedEquipment = Array.isArray(equipmentByModel[modelId]) ? equipmentByModel[modelId] : [];
  const toggleFavorite = id => setFavorites(prev => ({ ...prev, [modelId]: saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id] }));
  const base = commands.filter(c => !onlyEquipped || !c.requires || selectedEquipment.includes(c.requires));
  const visible = (driving ? commands : base).filter(c => (!driving || saved.includes(c.id)) && (driving || ((tab !== 'favorites' || saved.includes(c.id)) && (category === 'all' || category === c.category) && matchesSearch(c, query))));
  const activeCommand = commands.find(c => c.id === speech.speakingId);

  useEffect(() => {
    const install = e => { e.preventDefault(); setInstallPrompt(e); };
    const connection = () => setOnline(navigator.onLine);
    const installed = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', install);
    window.addEventListener('appinstalled', installed);
    window.addEventListener('online', connection); window.addEventListener('offline', connection);
    return () => { window.removeEventListener('beforeinstallprompt', install); window.removeEventListener('appinstalled', installed); window.removeEventListener('online', connection); window.removeEventListener('offline', connection); };
  }, []);
  useEffect(() => {
    const element = dialogRef.current;
    if (dialog && element && !element.open) element.showModal();
    else if (!dialog && element?.open) element.close();
  }, [dialog]);

  const install = async () => {
    if (!installPrompt) { setDialog('install'); return; }
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };
  const changeModel = id => { speech.stop(); setModelId(id); };

  return <div className={`app-shell ${driving ? 'driving-mode' : ''}`}>
    <aside className="sidebar">
      <a className="brand" href="./" aria-label="Xiao Di, inicio"><span className="brand-mark"><Mic size={22}/></span><span>xiǎo<span className="brand-light">di</span><small>TU COPILOTO EN MANDARÍN</small></span></a>
      <div className="sidebar-section-label">TU VEHÍCULO</div>
      <button className="vehicle-card" onClick={() => setDialog('models')}><div className="vehicle-name"><span>{model.name}</span><ChevronDown size={16}/></div><span className="vehicle-edition">DiLink · Versión China</span><CarIllustration color={model.color} compact={modelId.includes('dolphin')}/><span className="vehicle-profile"><span className="status-dot"/>Perfil seleccionado<Settings2 size={13}/></span></button>
      <div className="sidebar-section-label categories-label">EXPLORAR COMANDOS</div>
      <nav className="sidebar-nav" aria-label="Categorías">
        <button className={category === 'all' && tab === 'all' ? 'nav-active' : ''} onClick={() => { setCategory('all'); setTab('all'); }}><LayoutGrid size={18}/><span>Todos los comandos</span><small>{base.length}</small></button>
        {categories.map(c => <button key={c.id} className={category === c.id && tab === 'all' ? 'nav-active' : ''} onClick={() => { setCategory(c.id); setTab('all'); }}><CategoryIcon name={c.icon} size={18}/><span>{c.short}</span><small>{base.filter(item => item.category === c.id).length}</small></button>)}
        <div className="nav-divider"/><button className={tab === 'favorites' ? 'nav-active' : ''} onClick={() => { setTab('favorites'); setCategory('all'); }}><Star size={18}/><span>Mis favoritos</span><small>{saved.length}</small></button>
      </nav>
      <div className="sidebar-bottom"><span><ShieldCheck size={17}/>Hecho para acompañarte</span><p>Configura tus favoritos antes de iniciar el viaje. Usa la app con el auto detenido.</p><button onClick={() => setDialog('help')}><CircleHelp size={16}/>Guía de uso<ArrowRight size={14}/></button><div className="sidebar-footer">GUÍA INDEPENDIENTE <span>v1.0</span></div></div>
    </aside>

    <div className="main-shell">
      <header className="topbar">
        <div className="mobile-brand"><span className="brand-mark"><Mic size={19}/></span><strong>xiǎodi</strong></div>
        <div className="breadcrumb"><span>Tu copiloto</span><span>/</span><strong>Comandos de voz</strong></div>
        <div className="topbar-actions"><span className="system-status"><span className="status-dot"/>DiLink China</span><button className="install-button" onClick={install}><ArrowDownToLine size={17}/><span>Instalar app</span></button><button className={`drive-button ${driving ? 'driving-active' : ''}`} onClick={() => { speech.stop(); setDriving(v => !v); }}><CarFront size={18}/><span>{driving ? 'Salir de conducción' : 'Modo conducción'}</span></button></div>
      </header>

      <div className="content-wrap">
        <div className="mobile-model"><CarFront size={17}/><label htmlFor="mobile-model">Tu vehículo</label><select id="mobile-model" value={modelId} onChange={e => changeModel(e.target.value)}>{models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select><button aria-label="Configurar equipamiento" onClick={() => setDialog('equipment')}><Settings2 size={18}/></button></div>
        {!driving ? <section className="hero">
          <div className="hero-copy"><div className="eyebrow"><span/>HABLA SU IDIOMA. DISFRUTA EL VIAJE.</div><h1>Tu BYD te entiende.<br/><span>Conecta en mandarín.</span></h1><p>Encuentra el comando, escucha la pronunciación<br className="desktop-break"/> y deja que Xiao Di se encargue.</p><div className="hero-meta"><span><Headphones size={14}/>Audio en mandarín</span><i/><span>{commands.length} comandos</span><i/><span>4 modelos BYD</span></div></div>
          <div className="voice-visual" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="voice-core"><Mic size={35} strokeWidth={1.3}/></div><span className="orbit-dot dot-one"/><span className="orbit-dot dot-two"/><span className="voice-hello">你好，小迪<span>Nǐ hǎo, Xiǎo Dí</span></span><span className="visual-caption">SIEMPRE LISTO PARA AYUDAR</span></div>
        </section> : <section className="driving-heading"><span className="eyebrow">TUS ACCESOS RÁPIDOS</span><h1>Un toque. Un comando.</h1><p>Favoritos de tu {model.name} · Botones ampliados</p></section>}

        <section className="sticky-audio" aria-label="Controles globales de audio"><AudioControls speech={speech}/></section>
        {!online && <div className="notice"><WifiOff size={18}/><span>Estás sin conexión. Los comandos guardados están disponibles; el audio requiere una voz instalada localmente.</span></div>}
        {(!speech.supported || !speech.hasChineseVoice) && <div className="notice voice-notice"><Headphones size={19}/><span><strong>{speech.supported ? 'Prepara la voz en mandarín' : 'Tu navegador no admite audio de voz'}</strong>{speech.supported ? 'Instala una voz de chino (China continental) en tu celular para escuchar los comandos.' : 'Abre esta app en Chrome o Safari para usar la reproducción.'}</span><button onClick={() => setDialog('voice')}>Cómo hacerlo<ArrowRight size={15}/></button></div>}
        {speech.error && <div role="alert" className="notice error-notice">{speech.error}</div>}

        {!driving && <>
          <div className="library-top"><div className="tabs" role="tablist" aria-label="Biblioteca"><button role="tab" aria-selected={tab === 'all'} onClick={() => setTab('all')}><LayoutGrid size={17}/>Explorar<span>{commands.length}</span></button><button role="tab" aria-selected={tab === 'favorites'} onClick={() => setTab('favorites')}><Star size={17}/>Favoritos<span>{saved.length}</span></button></div><button className="equipment-button" onClick={() => setDialog('equipment')}><Settings2 size={16}/><span>Mi equipamiento</span></button></div>
          <div className="search-box"><Search size={21}/><input type="search" placeholder="¿Qué quieres que haga tu BYD?" aria-label="Buscar comandos" value={query} onChange={e => setQuery(e.target.value)}/>{query ? <button aria-label="Limpiar búsqueda" onClick={() => setQuery('')}><X size={18}/></button> : <span className="search-hint">Busca en español, chino o pinyin</span>}</div>
          <div className="filter-chips" aria-label="Filtrar por categoría"><button aria-pressed={category === 'all'} onClick={() => setCategory('all')}><LayoutGrid size={15}/>Todos</button>{categories.map(c => <button key={c.id} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}><CategoryIcon name={c.icon} size={15}/>{c.short}</button>)}</div>
        </>}

        <div className="results-heading"><h2>{driving || tab === 'favorites' ? 'Tus favoritos' : category === 'all' ? 'Todos los comandos' : categories.find(c => c.id === category).short}<span>{visible.length}</span></h2><button className="quick-view-toggle" aria-pressed={quick} onClick={() => setQuick(v => !v)} title={quick ? 'Desactivar para ver chino, pronunciación y estrellas de favoritos' : 'Mostrar solo icono, nombre en español y reproducción'}><Zap size={16}/><span>Vista rápida</span><span className="quick-view-switch" aria-hidden="true"/></button></div>
        {visible.length ? <div className="commands-grid">{visible.map(command => <CommandCard key={command.id} command={command} favorite={saved.includes(command.id)} onFavorite={toggleFavorite} speech={speech} driving={driving} quick={quick}/>)}</div> : <div className="empty-state">{driving || tab === 'favorites' ? <Star size={34}/> : <Search size={34}/>}<h3>{driving || tab === 'favorites' ? 'Tu próximo viaje empieza aquí' : 'No encontramos ese comando'}</h3><p>{driving || tab === 'favorites' ? 'En la vista completa, toca la estrella de un comando para guardarlo en este vehículo.' : 'Prueba con “aire”, “ventana” o “volumen”, o cambia los filtros.'}</p><button onClick={() => { setDriving(false); setTab('all'); setCategory('all'); setQuery(''); setOnlyEquipped(false); setQuick(false); }}>Explorar comandos<ArrowRight size={16}/></button></div>}
        <footer className="content-footer"><span><BookOpen size={15}/>Guía para DiLink / Xiao Di · Mercado China</span><span>Las funciones varían según versión y equipamiento.</span><button onClick={() => setDialog('help')}>Acerca de esta guía<ArrowRight size={13}/></button></footer>
      </div>
    </div>
    <div className="sr-only" role="status" aria-live="polite">{activeCommand ? `Reproduciendo: ${activeCommand.action}` : 'Audio detenido'}</div>

    <dialog ref={dialogRef} className="modal" onCancel={() => setDialog(null)} onClick={e => { if (e.target === dialogRef.current) setDialog(null); }} onClose={() => setDialog(null)} aria-labelledby="modal-title">
      <div className="modal-header"><span className="eyebrow">XIAO DI COMPANION</span><button aria-label="Cerrar" onClick={() => setDialog(null)}><X size={21}/></button></div>
      <h2 id="modal-title">{{ models: 'Elige tu BYD', equipment: 'Tu vehículo, tus funciones', voice: 'Activa la voz en mandarín', install: 'Lleva Xiao Di contigo', help: 'Tu guía de Xiao Di' }[dialog]}</h2>
      {dialog === 'models' && <><p>Cada vehículo tiene sus propios favoritos y equipamiento.</p><div className="model-grid">{models.map(m => <button key={m.id} className={modelId === m.id ? 'model-selected' : ''} onClick={() => { changeModel(m.id); setDialog(null); }}><CarIllustration color={m.color} compact={m.id.includes('dolphin')}/><strong>{m.name}</strong><span>{m.chinese} · {m.type}</span>{modelId === m.id && <Check size={18}/>}</button>)}</div><p className="fine-print">Los nombres comerciales no certifican compatibilidad. Revisa la versión y el idioma de DiLink de tu unidad.</p></>}
      {dialog === 'equipment' && <><p>Perfil: <strong>{model.name}</strong>. Marca únicamente las funciones instaladas en tu auto. Ninguna se presupone por modelo.</p><label className="equipment-filter"><input type="checkbox" checked={onlyEquipped} onChange={e => setOnlyEquipped(e.target.checked)}/>Mostrar solo comandos de mi equipamiento</label><div className="equipment-list">{equipment.map(item => <label key={item.id}><span>{item.label}</span><input type="checkbox" checked={selectedEquipment.includes(item.id)} onChange={() => setEquipment(prev => ({ ...prev, [modelId]: selectedEquipment.includes(item.id) ? selectedEquipment.filter(x => x !== item.id) : [...selectedEquipment, item.id] }))}/></label>)}</div><p className="fine-print">El catálogo completo siempre está disponible al desactivar el filtro. El modo conducción muestra todos tus favoritos.</p><button className="modal-primary" onClick={() => setDialog(null)}><Check size={17}/>Guardar equipamiento</button></>}
      {dialog === 'voice' && <><p>La pronunciación usa la síntesis de voz de tu teléfono en <strong>zh-CN</strong> (chino, China continental).</p><ol className="help-steps"><li><strong>Android</strong><p>En Ajustes busca “Síntesis de voz” o “Texto a voz”. Abre el motor de voz, entra en instalar datos de voz y descarga chino (China). Los nombres varían por fabricante.</p></li><li><strong>iPhone / iPad</strong><p>En Ajustes → Accesibilidad → Contenido leído / Lectura y voz → Voces, descarga una voz de chino (China continental).</p></li><li><strong>Vuelve a abrir la app</strong><p>Si el navegador no detecta la voz, ciérralo y ábrelo de nuevo. Prueba el audio con el vehículo detenido.</p></li></ol><p className="fine-print">Las voces disponibles dependen del sistema y navegador. Para escuchar sin internet, el paquete debe estar instalado localmente.</p></>}
      {dialog === 'install' && <><p>Instala esta guía para abrirla desde tu pantalla de inicio.</p><ol className="help-steps"><li><strong>Android · Chrome</strong><p>Abre el menú ⋮ y toca “Instalar aplicación” o “Añadir a pantalla de inicio”.</p></li><li><strong>iOS · Safari</strong><p>Toca Compartir y luego “Añadir a pantalla de inicio”.</p></li></ol><p className="fine-print">La instalación y el modo sin conexión requieren HTTPS o localhost. Abre la app al menos una vez con conexión para guardar el catálogo.</p></>}
      {dialog === 'help' && <><p>Un asistente de pronunciación independiente para vehículos BYD con DiLink en chino. No se conecta al auto ni verifica que un comando se haya ejecutado.</p><ol className="help-steps"><li><strong>Elige tu vehículo</strong><p>Configura el equipamiento y guarda tus comandos con la estrella. Los favoritos se guardan por modelo en este dispositivo.</p></li><li><strong>Escucha y repite</strong><p>Usa Normal o Lento. “Anteponer activación” reproduce 你好，小迪, espera 1,2 segundos tras terminar la frase y reproduce el comando. El teléfono debe ser audible para el auto.</p></li><li><strong>Prepara tu viaje</strong><p>El modo conducción amplía los favoritos. Configura y utiliza la pantalla con el vehículo detenido; durante el trayecto, pide ayuda a un acompañante.</p></li></ol><p>El catálogo incluye los 66 comandos solicitados. La fonética española es aproximada; escucha el audio para los tonos.</p><p className="fine-print">Las funciones y palabras de activación varían por año, mercado, firmware y equipamiento. Las versiones de exportación pueden usar “Hi, BYD”. Los perfiles no certifican compatibilidad con DiLink China.</p><a className="source-link" href="https://www.byd.com/content/dam/byd-site/co/support/new-owners-manual/YUANPRO-MANUAL-DE-USUARIO-CO.pdf" target="_blank" rel="noreferrer">Consultar manual oficial BYD Yuan Pro ↗</a><p className="fine-print">Guía independiente, sin afiliación con BYD. No usa micrófono, no graba tu voz ni envía comandos a servidores propios. El motor de voz del sistema puede requerir internet.</p></>}
    </dialog>
  </div>;
}
