import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import playersIllustration from '../../assets/frontend-references/jugadores.png';
import { ANIMAL_AVATARS, getAnimalAvatar } from '../utils/animalAvatars';

function suggestAnimal(list) {
  return (ANIMAL_AVATARS.find((animal) => !list.some((player) => player.animal === animal.id)) || ANIMAL_AVATARS[0]).id;
}

export default function PlayerSetup({ players, onSavePlayers, onCancel, draft, onDraftChange }) {
  const [list, setList] = useState(draft?.list ?? players);
  const [name, setName] = useState(draft?.name ?? '');
  const [selectedAnimal, setSelectedAnimal] = useState(() =>
    draft?.selectedAnimal ?? suggestAnimal(draft?.list ?? players)
  );
  const [editingId, setEditingId] = useState(draft?.editingId ?? null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const nameField = useRef(null);
  const listView = useRef(null);
  const pendingReveal = useRef(null);
  const editButtons = useRef(new Map());
  const editingPlayer = list.find((player) => player.id === editingId);
  const selectedAvatar = getAnimalAvatar(selectedAnimal);

  useEffect(() => {
    onDraftChange({ list, name, selectedAnimal, editingId });
  }, [list, name, selectedAnimal, editingId, onDraftChange]);

  function revealPlayer(id, smooth = false) {
    const viewport = listView.current;
    const row = editButtons.current.get(id)?.closest('li');
    if (!row || !viewport || viewport.scrollHeight <= viewport.clientHeight) return;
    const frame = viewport.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    const delta = item.bottom > frame.bottom - 4 ? item.bottom - frame.bottom + 4
      : item.top < frame.top + 4 ? item.top - frame.top - 4 : 0;
    if (delta) viewport.scrollBy({
      top: delta,
      behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant',
    });
  }

  useLayoutEffect(() => {
    if (pendingReveal.current) {
      revealPlayer(pendingReveal.current);
      pendingReveal.current = null;
    }
  }, [list]);

  useLayoutEffect(() => {
    if (editingId) revealPlayer(editingId, true);
  }, [editingId]);

  function resetForm(nextList) {
    setEditingId(null);
    setName('');
    setSelectedAnimal(suggestAnimal(nextList));
    setError('');
    nameField.current.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || list.some((player) => player.id !== editingId && player.name.toLowerCase() === trimmed.toLowerCase())) {
      setError(trimmed ? 'Ya existe un jugador con ese nombre.' : 'Por favor escribe un nombre.');
      nameField.current.focus();
      return;
    }

    const nextList = editingPlayer
      ? list.map((player) => player.id === editingId ? { ...player, name: trimmed, animal: selectedAnimal } : player)
      : [...list, { id: globalThis.crypto?.randomUUID?.() ?? `player-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: trimmed, animal: selectedAnimal }];
    pendingReveal.current = editingId ?? nextList.at(-1).id;
    setList(nextList);
    resetForm(nextList);
    setStatus(editingPlayer ? `Cambios guardados para ${trimmed}.` : `${trimmed} se agregó a la mesa.`);
  }

  function handleEdit(player) {
    setEditingId(player.id);
    setName(player.name);
    setSelectedAnimal(getAnimalAvatar(player.animal).id);
    setError('');
    nameField.current.focus();
  }

  function handleRemove(player, index) {
    const nextList = list.filter(({ id }) => id !== player.id);
    setStatus(`${player.name} salió de la mesa.`);
    setList(nextList);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nextList.slice(index).forEach(({ id }) => {
        editButtons.current.get(id)?.closest('li')?.animate(
          [{ transform: 'translateY(6px)', opacity: .78 }, { transform: 'none', opacity: 1 }],
          { duration: 160, easing: 'ease-out' },
        );
      });
    }
    if (player.id === editingId) {
      resetForm(nextList);
    } else {
      const neighbor = nextList[index] ?? nextList[index - 1];
      (editButtons.current.get(neighbor?.id) ?? nameField.current).focus();
    }
  }

  return (
    <main className="brand-panel player-setup">
      <div className="player-art" aria-hidden="true"><img src={playersIllustration} alt="" /></div>
      <div className="player-layout">
        <section aria-labelledby="player-form-title">
          <div className="player-intro">
            <h2 id="player-form-title">{editingPlayer ? `Editando a ${editingPlayer.name}` : '¿Quiénes se suman?'}</h2>
            <p>Ponte un apodo, elige tu animal interior y súmate al carrete. Prometemos no juzgar… mucho.</p>
          </div>
          <form className="player-panel player-form" data-editing={Boolean(editingPlayer)} onSubmit={handleSubmit}>
            {editingPlayer && <span className="player-edit-badge"><Pencil size={14} aria-hidden="true" /> Modo edición</span>}
            <label htmlFor="player-name">Nombre o apodo</label>
            <input ref={nameField} id="player-name" type="text" maxLength={20} value={name} placeholder="Escribe un nombre"
              aria-invalid={Boolean(error)} aria-describedby={error ? 'player-name-error' : undefined}
              onChange={(event) => { setName(event.target.value); setError(''); }} />
            {error && <p className="player-error" id="player-name-error" role="alert">{error}</p>}
            <fieldset>
              <legend>Animal</legend>
              <div className="player-animals">
                {ANIMAL_AVATARS.map((animal) => (
                  <label key={animal.id} className="player-animal">
                    <input className="sr-only" type="radio" name="player-animal" value={animal.id}
                      checked={selectedAnimal === animal.id} onChange={() => setSelectedAnimal(animal.id)} aria-describedby="player-animal-phrase" />
                    <img src={animal.image} alt="" width="42" height="42" />
                    <span>{animal.name}</span>
                    <Check className="player-selected" size={14} aria-hidden="true" />
                  </label>
                ))}
              </div>
              <p className="player-animal-phrase" id="player-animal-phrase" aria-live="polite">
                <strong>{selectedAvatar.name}</strong> · {selectedAvatar.phrase}
              </p>
            </fieldset>
            <div className="player-form-actions">
              <button className="brand-button brand-button-primary" type="submit">
                {editingPlayer ? <Check size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
                {editingPlayer ? 'Guardar cambios' : 'Agregar jugador'}
              </button>
              {editingPlayer && <button className="brand-button" type="button" onClick={() => resetForm(list)}>Cancelar edición</button>}
            </div>
          </form>
        </section>
        <section aria-labelledby="player-list-title">
          <div className="player-intro">
            <div className="player-list-heading">
              <h2 id="player-list-title">Listos para carretear</h2>
              <span>{list.length} {list.length === 1 ? 'persona' : 'personas'}</span>
            </div>
            <p>La banda está casi lista. ¿Falta algún personaje?</p>
          </div>
          {list.length ? (
            <ol className="player-list" ref={listView}>
              {list.map((player, index) => (
                <li className="player-row" data-editing={player.id === editingId} key={player.id}>
                  <span className="player-order">{String(index + 1).padStart(2, '0')}</span>
                  <img src={getAnimalAvatar(player.animal).image} alt="" width="36" height="36" />
                  <span className="player-row-name">
                    {player.name}
                    {player.id === editingId && <span className="player-edit-badge">Editando</span>}
                  </span>
                  <button ref={(node) => {
                    if (node) editButtons.current.set(player.id, node);
                    else editButtons.current.delete(player.id);
                  }}
                    type="button" onClick={() => handleEdit(player)} aria-label={`Editar a ${player.name}`}>
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => handleRemove(player, index)} aria-label={`Eliminar a ${player.name}`}>
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
          ) : <p className="player-panel player-empty">La mesa está vacía. Agrega a la primera persona para continuar.</p>}
          <p className="sr-only" role="status">{status}</p>
        </section>
      </div>
      <div className="player-save">
        {onCancel && <button className="brand-button" type="button" onClick={onCancel}><ArrowLeft size={18} aria-hidden="true" /> Volver al menú</button>}
        <button className="brand-button brand-button-primary" type="button" disabled={!list.length || Boolean(editingPlayer)}
          onClick={() => onSavePlayers(list)}><Save size={18} aria-hidden="true" /> Guardar jugadores</button>
      </div>
    </main>
  );
}
