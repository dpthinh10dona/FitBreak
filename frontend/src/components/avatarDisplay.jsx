import { useEffect, useRef } from 'react';
import { parseHeroLook, drawHeroBackdrop, drawHeroSprite } from '../world/heroArt';
import '../style/avatarDisplay.css';

const AvatarDisplay = ({ equippedItems = {}, player = {} }) => {
  const canvasRef = useRef(null);
  const bgItem = equippedItems?.background;
  const skinItem = equippedItems?.skin;
  const shirtItem = equippedItems?.shirt;
  const hairItem = equippedItems?.hair;
  const weaponItem = equippedItems?.weapon;
  const playerSkin = player?.skin;
  const playerJob = player?.job;
  const playerWeapon = player?.weapon;
  const playerLantern = player?.lantern;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const items = {
      background: bgItem,
      skin: skinItem,
      shirt: shirtItem,
      hair: hairItem,
      weapon: weaponItem,
    };
    const look = parseHeroLook(items, {
      skin: playerSkin,
      job: playerJob,
      weapon: playerWeapon,
      lantern: playerLantern,
    });

    ctx.clearRect(0, 0, 96, 96);
    ctx.imageSmoothingEnabled = false;
    if (bgItem !== null) {
      drawHeroBackdrop(ctx, look.bg || 'default', 96, 96, 0);
    }
    drawHeroSprite(ctx, 48, 84, look, 'down', 0, 1.4, 0);
  }, [bgItem, skinItem, shirtItem, hairItem, weaponItem, playerSkin, playerJob, playerWeapon, playerLantern]);

  return (
    <div className="avatar-container">
      <canvas
        ref={canvasRef}
        width={96}
        height={96}
        className="avatar-canvas"
        aria-label="Hero avatar"
      />
    </div>
  );
};

export default AvatarDisplay;
