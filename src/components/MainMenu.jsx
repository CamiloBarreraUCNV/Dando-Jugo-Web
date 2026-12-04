import React from 'react';
import { Play, RotateCcw, Settings } from 'lucide-react';
import logo from '../../assets/frontend-references/logo vertical.png';
import table from '../../assets/frontend-references/mesa-mainmenu.png';
import glass from '../../assets/frontend-references/vaso-mainmenu.png';
import leftChair from '../../assets/frontend-references/silla1-mainmenu.png';
import rightChair from '../../assets/frontend-references/silla2-mainmenu.png';
import { whatsNew } from '../data/whatsNew';

export default function MainMenu({ players, savedGameLabel, onContinue, onNewGame, onOptions }) {
  return (
    <main className="brand-menu">
      <div className="brand-menu-actions">
        <img className="brand-main-logo" src={logo} alt="Dando Jugo" />
        <div className="brand-action-stack">
          <button className="brand-button" type="button" disabled={!savedGameLabel} onClick={onContinue} aria-describedby="continue-status">
            <RotateCcw size={19} aria-hidden="true" /> Continuar partida
          </button>
          <p className="brand-muted brand-menu-status" id="continue-status">{savedGameLabel || 'Sin partida guardada'}</p>
          <button className="brand-button brand-button-primary" type="button" onClick={onNewGame}>
            <Play size={19} aria-hidden="true" /> Iniciar partida
          </button>
          {players.length > 0 && <p className="brand-muted brand-menu-status">Mesa guardada · {players.length} {players.length === 1 ? 'jugador' : 'jugadores'}</p>}
          <button className="brand-button" type="button" onClick={onOptions}>
            <Settings size={19} aria-hidden="true" /> Configuraciones
          </button>
        </div>
      </div>
      <aside className="brand-menu-news" aria-labelledby="news-title">
        <div className="brand-news-copy">
          <h2 id="news-title">Novedades</h2>
          <ul>{whatsNew.map(({ title, description, status }) => (
            <li key={title}><strong>{title}</strong><span className="brand-news-status">{status}</span><p>{description}</p></li>
          ))}</ul>
        </div>
      </aside>
      <div className="brand-menu-art" aria-hidden="true">
        <div className="brand-table-scene">
          <img className="brand-scene-chair brand-scene-chair-left" src={leftChair} alt="" />
          <img className="brand-scene-chair brand-scene-chair-right" src={rightChair} alt="" />
          <div className="brand-scene-table-group">
            <img className="brand-scene-table" src={table} alt="" />
            <img className="brand-scene-glass" src={glass} alt="" />
          </div>
        </div>
      </div>
    </main>
  );
}
