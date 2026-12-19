export function chronicle(t, playerName) {
  const name = playerName || t('Bạn', 'You');
  return [
    [
      t('Rừng Mạch Nguồn', 'Heartwood'),
      t('Sói Sừng Rêu', 'Moss Antler'),
      t(
        `Đêm mẹ mất tích, mọi chiếc đèn trong làng đều tắt. Chỉ chiếc đèn mẹ để lại cho ${name} còn ấm. Trong tim đèn, một hạt cây khẽ đập.`,
        `The night Mother vanished, every lamp in the village went out. Only the lantern she left ${name} was warm. A seed beat inside its wick.`,
      ),
      t(
        `Một con sói đứng chắn lối vào Cây Mẹ. Dưới chân nó là chiếc guốc nhỏ của em trai ${name}. Đất rung mỗi lần con sói thở.`,
        `A wolf guards the Mother Tree. Beneath its paw lies ${playerName ? name + "’s" : "your"} little brother’s wooden shoe. The ground rises with every breath.`,
      ),
      t(
        'Trong rương có một mẩu thư của mẹ. “Nếu nghe tiếng khóc dưới rễ cây, con sẽ làm gì?”',
        'Mother left a note in the chest. “If you heard weeping beneath the roots, what would you do?”',
      ),
      t(
        'Ánh đèn soi rõ một đường hầm. Lũ trẻ men theo vệt sáng trở về làng.',
        'The lantern reveals a tunnel. Children follow its glow back to the village.',
      ),
      t(
        `${name} áp tai vào đất. Tiếng khóc là tiếng sói con. Bạn đào một lối nhỏ cho nó về với mẹ.`,
        `With an ear to the earth, ${name} can hear a wolf cub crying. You dig a way back to its mother.`,
      ),
      t(
        'Lớp gai đen trên sừng sói rụng xuống. Lần đầu sau ba mùa hạn, nước chảy về ruộng. Một chiếc thuyền giấy trôi ngược dòng.',
        'Black thorns fall from the antlers. Water reaches the fields after three dry seasons. A paper boat floats upstream.',
      ),
    ],
    [
      t('Hồ Đèn Trôi', 'Lantern Lake'),
      t('Giao Long', 'River Warden'),
      t(
        'Mỗi đêm người làng thả một ngọn đèn để gọi người thân trở về. Đêm nay, tất cả đứng im giữa hồ.',
        'Each night the villagers send lanterns out to call loved ones home. Tonight they stand still in the middle of the lake.',
      ),
      t(
        'Trên thuyền giấy có nét chữ của mẹ. “Đừng giữ nước lại chỉ vì sợ khát.” Giao Long cuộn mình quanh cửa đập.',
        'Mother’s writing marks the boat. “Fear of thirst cannot hold the river.” The serpent coils around the sluice.',
      ),
      t(
        'Một người lái đò lạc trong sương. Từ lòng hồ vang lên tiếng chuông đáp lại.',
        'A ferryman loses his way in the fog. A bell answers from the lake bed.',
      ),
      t(
        `${name} treo đèn lên cột buồm. Từng chiếc thuyền nhỏ tìm được nhau trong sương.`,
        `${name} hang${playerName ? "s" : ""} the lamp from the mast. One by one the boats find each other.`,
      ),
      t(
        `${name} đếm nhịp chuông. Trong quãng lặng giữa hai tiếng ngân, bạn nghe thấy chốt đập kẹt dưới đá.`,
        `Between two chimes ${name} hear${playerName ? "s" : ""} a latch caught under a stone.`,
      ),
      t(
        'Cửa đập bật mở. Dưới lớp vảy nứt, Giao Long giữ một nắm cát còn ấm.',
        'The sluice opens. Beneath cracked scales the serpent guards a handful of warm sand.',
      ),
    ],
    [
      t('Tháp Cát Vàng', 'Amber Spires'),
      t('Chó Rừng Canh Cát', 'Dune Keeper'),
      t(
        'Cát từng là đáy một dòng sông. Dọc bờ cũ, những căn nhà không cửa quay mặt về một ngọn tháp.',
        'The dunes were once a riverbed. Doorless homes line its banks, all facing a tower.',
      ),
      t(
        'Trong tháp, hàng nghìn bánh răng quay suốt ngày đêm. Người giữ tháp đã quên lần cuối mình ngủ.',
        'Thousands of gears turn day and night. The keeper cannot recall the last time he slept.',
      ),
      t(
        `“Nếu dừng guồng, ai sẽ đưa nước lên làng?” Ông đưa cho ${name} chiếc chìa khóa nóng rực.`,
        `“Who will lift the water if I stop?” He gives ${name} a burning key.`,
      ),
      t(
        `${name} thắp đèn trên tháp. Hàng xóm kéo tới, chia nhau từng phiên trực.`,
        `${name} light${playerName ? "s" : ""} the tower. Neighbours arrive and take turns at the wheel.`,
      ),
      t(
        `${name} tắt máy một nhịp. Từ dưới cát vọng lên tiếng nước chảy qua một ống dẫn cũ.`,
        `${name} stop${playerName ? "s" : ""} the engine for a moment. Beneath the sand, water trickles through an old pipe.`,
      ),
      t(
        `Người giữ tháp ngủ thiếp trên bậc đá. Trong giấc ngủ ông gọi tên mẹ ${name} và chỉ về đỉnh tuyết.`,
        'The keeper sleeps on the steps. In his dreams he calls Mother’s name and points to the snowy pass.',
      ),
    ],
    [
      t('Đèo Lặng Gió', 'Stillwind Pass'),
      t('Gấu Băng', 'Frost Bear'),
      t(
        `Giữa hai vách núi treo một cây cầu. Từng tấm ván khắc tên một người từng mang đèn. Tấm cuối cùng khắc tên ${name}.`,
        `The bridge planks bear the names of lantern keepers. The last bears the name “${name}”.`,
      ),
      t(
        'Gấu trắng nằm chắn cầu, bàn chân mắc vào dây thép. Những sợi dây kéo dài đến tận miệng núi lửa.',
        'A bear blocks the bridge, its paw caught in wires that stretch to the volcano.',
      ),
      t(
        'Tuyết bắt đầu lở. Đoàn người phía sau vẫn chưa qua cầu.',
        `Snow breaks loose. The people behind ${name} have yet to cross.`,
      ),
      t(
        `Đèn của ${name} dẫn mọi người vào một hang đá. Họ bện áo thành dây cứu gấu.`,
        `${name} guide${playerName ? "s" : ""} the group into a cave. They braid coats into a rope to rescue the bear.`,
      ),
      t(
        `${name} cảm thấy sợi dây chùng theo từng cơn gió. Bạn chờ đúng nhịp để gỡ chân gấu.`,
        `The wire gives with each gust. ${name} wait${playerName ? "s" : ""} for the right moment to free the paw.`,
      ),
      t(
        'Gấu đứng dậy, để lộ một trang sổ. Mẹ đã tự buộc mình vào lò lửa để cả làng không phải chịu rét.',
        'The bear rises from a torn page. Mother bound herself to the furnace so the village would never feel cold.',
      ),
    ],
    [
      t('Miệng Lò Đỏ', 'Ember Caldera'),
      t('Rồng Tro', 'Ash Dragon'),
      t(
        'Bên kia dòng nham thạch, mẹ đang ngủ. Mỗi lần bà thở, lò lửa hút đi một chút ánh sáng từ ngực bà.',
        'Beyond the lava, Mother sleeps. Each breath feeds the furnace a little light from her chest.',
      ),
      t(
        `Rồng Tro chìa ra một vòng xích vừa cổ tay ${name}. “Đến lượt con rồi.” Chiếc đèn trong tay bạn bỗng nặng trĩu.`,
        `The dragon offers a shackle shaped to ${playerName ? name + "’s" : "your"} wrist. “Your turn.” The lantern suddenly feels heavy.`,
      ),
      t(
        `${name} mở đèn. Hạt cây đã nứt vỏ. Bạn có thể giơ nó lên cao hoặc đặt nó xuống đất.`,
        `Inside the lamp, the seed has split. ${name} can hold it high or lay it in the earth.`,
      ),
      t(
        'Cả thung lũng nhìn thấy ánh sáng. Từ xa, hàng trăm đốm lửa nhỏ cùng đáp lại.',
        'The valley sees the glow. Hundreds of little fires answer.',
      ),
      t(
        `Trong đất có một nhịp đập khác. Rễ Cây Mẹ đã đi cùng ${name} suốt chặng đường.`,
        `Another pulse answers underground. The Mother Tree’s roots have followed ${name} all this way.`,
      ),
      t(
        'Khi lớp tro cuối cùng tan đi, con rồng bé xíu cuộn tròn ngủ trong lòng bàn tay mẹ.',
        'As the last ash falls away, a tiny dragon curls up asleep in Mother’s palm.',
      ),
    ],
  ];
}
