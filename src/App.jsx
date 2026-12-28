import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine, ArrowRight, ArrowUpDown, BookOpen, CarFront, ChevronDown, CircleHelp,
  GraduationCap, Headphones, LayoutGrid, Mic, Search, Settings2, ShieldCheck, Star,
  Thermometer, WifiOff, X, Zap,
} from 'lucide-react';
import { categories, commands, matchesSearch, models } from './data/commands';
import { getCommand } from './data/library';
import { useLibrary } from './hooks/useLibrary';
import { useSpeech } from './hooks/useSpeech';
import AudioControls from './components/AudioControls';
import CommandCard from './components/CommandCard';
import FavoriteOrganizer from './components/FavoriteOrganizer';
import { CarIllustration, CategoryIcon } from './components/Icons';
import { EquipmentPanel, GuidePanel, InstallPanel, ModelPicker } from './components/InfoPanels';
import PracticePanel from './components/PracticePanel';
import ReviewPanel from './components/ReviewPanel';
import SettingsPanel from './components/SettingsPanel';
import TemperaturePanel from './components/TemperaturePanel';
import VoiceSettings from './components/VoiceSettings';

const dialogTitles = {
  models: 'Elige tu BYD', equipment: 'Tu vehículo, tus funciones', voice: 'Voz y diagnóstico',
  install: 'Lleva Xiao Di contigo', help: 'Tu guía de Xiao Di', settings: 'Ajustes fáciles',
  temperature: 'Aire a tu temperatura', practice: 'Escucha y repite', review: '¿Funcionó en tu auto?',
};

export default function App() {
  const library = useLibrary();
  const speech = useSpeech();
  const initialHome = useRef(library.home).current;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [tab, setTab] = useState(['favorites', 'driving'].includes(initialHome) ? 'favorites' : 'all');
  const [driving, setDriving] = useState(initialHome === 'driving');
  const [dialog, setDialog] = useState(null);
  const [selectedCommand, setSelectedCommand] = useState(null);
  const [organizing, setOrganizing] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [online, setOnline] = useState(navigator.onLine);
  const [onlyEquipped, setOnlyEquipped] = useState(false);
  const [resultFilter, setResultFilter] = useState('all');
  const dialogRef = useRef(null);
  const { model, modelId, saved, quick, setQuick } = library;
  const base = library.catalog.filter(command => !onlyEquipped || !command.requires || library.selectedEquipment.includes(command.requires));
  const source = driving || tab === 'favorites' ? library.savedCommands : base;
  const visible = source.filter(command => driving || (
    (!onlyEquipped || !command.requires || library.selectedEquipment.includes(command.requires)) &&
    (category === 'all' || category === command.category) && matchesSearch(command, query) &&
    (resultFilter === 'all' || (library.currentReviews[command.id]?.status || 'untested') === resultFilter)
  ));
  const activeCommand = getCommand(speech.speakingId);
  const practiceCommand = selectedCommand || library.savedCommands[0] || commands[0];

  useEffect(() => { if (['quick', 'driving'].includes(initialHome)) setQuick(true); }, [initialHome, setQuick]);
  useEffect(() => {
    const install = event => { event.preventDefault(); setInstallPrompt(event); };
    const connection = () => setOnline(navigator.onLine);
    const installed = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', install);
    window.addEventListener('appinstalled', installed);
    window.addEventListener('online', connection);
    window.addEventListener('offline', connection);
    return () => {
      window.removeEventListener('beforeinstallprompt', install);
      window.removeEventListener('appinstalled', installed);
      window.removeEventListener('online', connection);
      window.removeEventListener('offline', connection);
    };
  }, []);
  useEffect(() => {
    const element = dialogRef.current;
    if (dialog && element) {
      if (!element.open) element.showModal();
      element.scrollTop = 0;
      element.querySelector('button[aria-label="Cerrar"]')?.focus({ preventScroll: true });
    } else if (element?.open) element.close();
  }, [dialog]);

  const closeDialog = () => {
    if (['practice', 'temperature', 'voice'].includes(dialog)) speech.stop();
    setDialog(null);
  };
  const navigate = (nextTab, nextCategory = 'all') => {
    speech.stop(); setDriving(false); setTab(nextTab); setCategory(nextCategory);
    setQuery(''); setResultFilter('all'); setOrganizing(false); setDialog(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const goHome = () => {
    const home = library.home;
    navigate(['favorites', 'driving'].includes(home) ? 'favorites' : 'all');
    if (home === 'driving') setDriving(true);
    if (['quick', 'driving'].includes(home)) setQuick(true);
  };
  const toggleDriving = () => {
    speech.stop(); setOrganizing(false); setDialog(null); setDriving(!driving);
    if (!driving) { setQuick(true); setTab('favorites'); setCategory('all'); setQuery(''); }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const openPractice = (command = library.savedCommands[0] || commands[0]) => {
    speech.stop(); setSelectedCommand(command); setDialog('practice');
  };
  const openReview = command => { speech.stop(); setSelectedCommand(command); setDialog('review'); };
  const changeModel = id => { speech.stop(); library.setModelId(id); setOrganizing(false); };
  const install = async () => {
    if (!installPrompt) { setDialog('install'); return; }
    await installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null);
  };
  const restoreBackup = backup => {
    speech.stop(); library.restore(backup); speech.setRate(backup.settings.rate);
    speech.setPrependActivation(backup.settings.activation); setOrganizing(false);
    setQuery(''); setCategory('all'); setResultFilter('all');
  };

  return <div className={`app-shell everyday-layout action-side-${library.buttonSide} ${quick ? 'quick-layout' : ''} ${driving ? 'driving-mode' : ''}`}>
    <aside className="sidebar">
      <button className="brand brand-home" onClick={goHome} aria-label="Xiao Di, mi inicio"><span className="brand-mark"><Mic size={22}/></span><span>xiǎo<span className="brand-light">di</span><small>TU COPILOTO EN MANDARÍN</small></span></button>
      <div className="sidebar-section-label">TU VEHÍCULO</div>
      <button className="vehicle-card" onClick={() => setDialog('models')}><div className="vehicle-name"><span>{model.name}</span><ChevronDown size={16}/></div><span className="vehicle-edition">DiLink · Versión China</span><CarIllustration color={model.color} compact={modelId.includes('dolphin')}/><span className="vehicle-profile"><span className="status-dot"/>Perfil seleccionado<Settings2 size={13}/></span></button>
      <div className="sidebar-section-label categories-label">EXPLORAR COMANDOS</div>
      <nav className="sidebar-nav" aria-label="Categorías">
        <button className={category === 'all' && tab === 'all' ? 'nav-active' : ''} onClick={() => navigate('all')}><LayoutGrid size={18}/><span>Todos los comandos</span><small>{base.length}</small></button>
        {categories.map(item => <button key={item.id} className={category === item.id && tab === 'all' ? 'nav-active' : ''} onClick={() => navigate('all', item.id)}><CategoryIcon name={item.icon} size={18}/><span>{item.short}</span><small>{base.filter(command => command.category === item.id).length}</small></button>)}
        <div className="nav-divider"/>
        <button className={tab === 'favorites' ? 'nav-active' : ''} onClick={() => navigate('favorites')}><Star size={18}/><span>Mis favoritos</span><small>{saved.length}</small></button>
        <button onClick={() => openPractice()}><GraduationCap size={18}/><span>Practicar</span></button>
        <button aria-label="Abrir ajustes" onClick={() => setDialog('settings')}><Settings2 size={18}/><span>Ajustes</span></button>
      </nav>
      <div className="sidebar-bottom"><span><ShieldCheck size={17}/>Hecho para acompañarte</span><p>Prepara tus favoritos antes de salir. Usa la pantalla con el auto detenido o con ayuda del copiloto.</p><button onClick={() => setDialog('help')}><CircleHelp size={16}/>Guía de uso<ArrowRight size={14}/></button><div className="sidebar-footer">GUÍA INDEPENDIENTE <span>v1.2</span></div></div>
    </aside>

    <div className="main-shell">
      <header className="topbar">
        <button className="mobile-brand brand-home" onClick={goHome} aria-label="Ir a mi inicio"><span className="brand-mark"><Mic size={19}/></span><strong>xiǎodi</strong></button>
        <div className="breadcrumb"><span>Tu copiloto</span><span>/</span><strong>Comandos de voz</strong></div>
        <div className="topbar-actions"><span className="system-status"><span className="status-dot"/>DiLink China</span><button className="install-button" onClick={install}><ArrowDownToLine size={17}/><span>Instalar app</span></button><button className={`drive-button ${driving ? 'driving-active' : ''}`} onClick={toggleDriving}><CarFront size={18}/><span>{driving ? 'Salir de conducción' : 'Modo conducción'}</span></button></div>
      </header>

      <main className="content-wrap">
        <div className="mobile-model"><CarFront size={17}/><label htmlFor="mobile-model">Tu vehículo</label><select id="mobile-model" value={modelId} onChange={event => changeModel(event.target.value)}>{models.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button aria-label="Configurar equipamiento" onClick={() => setDialog('equipment')}><Settings2 size={18}/></button></div>
        <section className="workspace-intro"><div><span className="eyebrow">TU COPILOTO EN MANDARÍN</span><h1>{driving ? 'Un toque. Un comando.' : '¿Qué quieres que haga tu BYD?'}</h1><p>{driving ? `Favoritos de tu ${model.name} · Botones ampliados` : 'Busca en español. Toca reproducir. Xiao Di escucha en mandarín.'}</p></div><span className="intro-mark" aria-hidden="true"><Mic size={28}/></span></section>
        <section className="sticky-audio" aria-label="Controles globales de audio"><AudioControls speech={speech}/></section>
        {!online && <div className="notice"><WifiOff size={18}/><span>Estás sin conexión. El catálogo sigue disponible; el audio requiere una voz local.</span></div>}
        {(!speech.supported || !speech.hasChineseVoice) && <div className="notice voice-notice"><Headphones size={19}/><span><strong>{!speech.supported ? 'Tu navegador no admite audio de voz' : speech.checkingVoices ? 'Buscando la voz de mandarín…' : 'El navegador no informa una voz de mandarín'}</strong>{speech.supported ? 'Si ya la instalaste, prueba el audio y vuelve a detectar las voces. El aviso no confirma que falte el paquete.' : 'Abre esta app en Chrome o Safari para usar la reproducción.'}</span><button onClick={() => setDialog('voice')}>Revisar voz<ArrowRight size={15}/></button></div>}
        {speech.error && <div role="alert" className="notice error-notice">{speech.error}</div>}
        <div className="command-shortcuts"><button onClick={() => { speech.stop(); setDialog('temperature'); }}><Thermometer size={19}/><span>Temperatura</span><small>{library.temperature} °C</small></button><button onClick={() => openPractice()}><GraduationCap size={19}/><span>Modo práctica</span><ArrowRight size={15}/></button></div>

        {!driving && <>
          <div className="library-top"><div className="tabs" role="tablist" aria-label="Biblioteca"><button role="tab" aria-selected={tab === 'all'} onClick={() => navigate('all')}><LayoutGrid size={17}/>Explorar<span>{library.catalog.length}</span></button><button role="tab" aria-selected={tab === 'favorites'} onClick={() => navigate('favorites')}><Star size={17}/>Favoritos<span>{saved.length}</span></button></div><div className="library-settings"><button className="equipment-button" aria-label="Configurar voz" onClick={() => setDialog('voice')}><Headphones size={17}/><span>Voz</span></button><button className="equipment-button" onClick={() => setDialog('equipment')}><Settings2 size={16}/><span>Mi equipamiento</span></button></div></div>
          <div className="search-box"><Search size={21}/><input type="search" placeholder="¿Qué quieres que haga tu BYD?" aria-label="Buscar comandos" value={query} onChange={event => setQuery(event.target.value)}/>{query ? <button aria-label="Limpiar búsqueda" onClick={() => setQuery('')}><X size={18}/></button> : <span className="search-hint">Español, chino o pinyin</span>}</div>
          <div className="filter-chips" aria-label="Filtrar por categoría"><button aria-pressed={category === 'all'} onClick={() => setCategory('all')}><LayoutGrid size={15}/>Todos</button>{categories.map(item => <button key={item.id} aria-pressed={category === item.id} onClick={() => setCategory(item.id)}><CategoryIcon name={item.icon} size={15}/>{item.short}</button>)}</div>
          {!quick && <label className="result-filter">Mis pruebas<select aria-label="Filtrar por mis pruebas" value={resultFilter} onChange={event => setResultFilter(event.target.value)}><option value="all">Todos los resultados</option><option value="works">Me funcionan</option><option value="fails">No me funcionaron</option><option value="untested">Sin probar</option></select></label>}
        </>}

        <div className="results-heading"><h2>{driving || tab === 'favorites' ? 'Tus favoritos' : category === 'all' ? 'Todos los comandos' : categories.find(item => item.id === category).short}<span>{visible.length}</span></h2><div className="results-actions">{tab === 'favorites' && saved.length > 1 && !driving && <button className="organize-button" aria-pressed={organizing} onClick={() => setOrganizing(value => !value)}><ArrowUpDown size={16}/>{organizing ? 'Ver comandos' : 'Ordenar'}</button>}<button className="quick-view-toggle" aria-pressed={quick} onClick={() => { setQuick(value => !value); setResultFilter('all'); }} title={quick ? 'Ver chino, pronunciación, estrellas y opciones' : 'Solo icono, español y reproducción'}><Zap size={16}/><span>Vista rápida</span><span className="quick-view-switch" aria-hidden="true"/></button></div></div>
        {organizing && tab === 'favorites' && !driving ? <FavoriteOrganizer commands={library.savedCommands} onMove={library.reorderFavorite} onDone={() => setOrganizing(false)}/> : visible.length ? <div className="commands-grid">{visible.map(command => <CommandCard key={command.id} command={command} favorite={saved.includes(command.id)} onFavorite={library.toggleFavorite} speech={speech} driving={driving} quick={quick} onPractice={openPractice} onReview={openReview} review={library.currentReviews[command.id]}/>)}</div> : <div className="empty-state">{driving || tab === 'favorites' ? <Star size={34}/> : <Search size={34}/>}<h3>{driving || tab === 'favorites' ? 'Tu próximo viaje empieza aquí' : 'No encontramos ese comando'}</h3><p>{driving || tab === 'favorites' ? 'En la vista completa, toca la estrella de un comando. Después puedes ordenar tus favoritos.' : 'Prueba con “aire”, “ventana” o “volumen”, o cambia los filtros.'}</p><button onClick={() => { navigate('all'); setOnlyEquipped(false); setQuick(false); }}>Explorar comandos<ArrowRight size={16}/></button></div>}
        <footer className="content-footer"><span><BookOpen size={15}/>DiLink / Xiao Di · Mercado China</span><span>Funciones según versión y equipamiento.</span><button onClick={() => setDialog('help')}>Guía de uso<ArrowRight size={13}/></button></footer>
      </main>
    </div>

    <nav className="bottom-nav" aria-label="Accesos principales">
      <button aria-label="Ver todos los comandos" aria-current={tab === 'all' && !driving ? 'page' : undefined} onClick={() => navigate('all')}><LayoutGrid size={21}/><span>Comandos</span></button>
      <button aria-label="Ver mis favoritos" aria-current={tab === 'favorites' || driving ? 'page' : undefined} onClick={() => navigate('favorites')}><Star size={21}/><span>Favoritos</span></button>
      <button onClick={() => openPractice()}><GraduationCap size={22}/><span>Practicar</span></button>
      <button aria-label="Abrir ajustes" onClick={() => setDialog('settings')}><Settings2 size={21}/><span>Ajustes</span></button>
    </nav>
    <div className="sr-only" role="status" aria-live="polite">{activeCommand ? `Audio: ${activeCommand.action}` : 'Audio detenido'}</div>

    <dialog ref={dialogRef} className="modal" onCancel={closeDialog} onClick={event => { if (event.target === dialogRef.current) closeDialog(); }} onClose={closeDialog} aria-labelledby="modal-title">
      <div className="modal-header"><span className="eyebrow">XIAO DI COMPANION</span><button aria-label="Cerrar" onClick={closeDialog}><X size={21}/></button></div>
      <h2 id="modal-title">{dialogTitles[dialog]}</h2>
      {dialog === 'models' && <ModelPicker library={library} onSelect={id => { changeModel(id); closeDialog(); }}/>}
      {dialog === 'equipment' && <EquipmentPanel library={library} onlyEquipped={onlyEquipped} setOnlyEquipped={setOnlyEquipped} onDone={closeDialog}/>}
      {dialog === 'voice' && <VoiceSettings speech={speech}/>}
      {dialog === 'install' && <InstallPanel/>}
      {dialog === 'help' && <GuidePanel onSettings={() => setDialog('settings')}/>}
      {dialog === 'settings' && <><SettingsPanel library={library} speech={speech} onHome={goHome} onVoice={() => setDialog('voice')} onEquipment={() => setDialog('equipment')} onRestore={restoreBackup}/><button className="modal-primary" onClick={closeDialog}>Listo</button></>}
      {dialog === 'temperature' && <TemperaturePanel library={library} speech={speech} onPractice={openPractice}/>}
      {dialog === 'practice' && <PracticePanel key={`${modelId}:${practiceCommand.id}`} library={library} speech={speech} initialCommand={practiceCommand}/>}
      {dialog === 'review' && selectedCommand && <ReviewPanel key={`${modelId}:${selectedCommand.id}`} command={selectedCommand} model={model} review={library.currentReviews[selectedCommand.id]} onSave={(status, note) => { library.saveReview(selectedCommand.id, status, note); closeDialog(); }}/>}
    </dialog>
  </div>;
}
