import { useState } from 'react';
import AvatarDisplay from './avatarDisplay';
import '../style/vitalia.css';
const pets = ['ember', 'moss', 'lumi', 'astra', 'clover'];

export function Pet({ name }) {
  return <span className={'vt-pet sprite-' + pets.indexOf(name)} role="img" aria-label={name} />;
}

export function Hero({ items, portrait = false, playerName }) {
  const [failed, setFailed] = useState(null);
  const equipped = items?.skin && failed !== items.skin;
  return (
    <div
      className={portrait ? 'vt-portrait' : 'vt-hero'}
      role="img"
      aria-label={playerName}
      onErrorCapture={(event) => {
        if (event.target.classList.contains('layer-skin')) setFailed(items.skin);
      }}
    >
      {equipped ? (
        <AvatarDisplay
          key={JSON.stringify(items)}
          equippedItems={portrait ? items : { ...items, background: null }}
        />
      ) : (
        <span className="vt-default sprite-5" />
      )}
    </div>
  );
}
