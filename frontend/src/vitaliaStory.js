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
        `${name} áp tai vào đất. Tiếng khóc là tiếng sói con. ${name} đào một lối nhỏ cho nó về với mẹ.`,
        `With an ear to the earth, ${name} ${playerName ? 'hears' : 'hear'} a wolf cub crying and ${playerName ? 'digs' : 'dig'} a way back to its mother.`,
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
        `${name} đếm nhịp chuông. Trong quãng lặng giữa hai tiếng ngân, ${name} nghe thấy chốt đập kẹt dưới đá.`,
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
        `${name} cảm thấy sợi dây chùng theo từng cơn gió và chờ đúng nhịp để gỡ chân gấu.`,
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
        `Rồng Tro chìa ra một vòng xích vừa cổ tay ${name}. “Đến lượt con rồi.” Chiếc đèn trong tay ${name} bỗng nặng trĩu.`,
        `The dragon offers a shackle shaped to ${playerName ? name + "’s" : "your"} wrist. “Your turn.” The lantern suddenly feels heavy.`,
      ),
      t(
        `${name} mở đèn. Hạt cây đã nứt vỏ. ${name} có thể giơ nó lên cao hoặc đặt nó xuống đất.`,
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
    [
      t('Thánh Địa Tử Đằng', 'Wisteria Moonrise'),
      t('Hươu Trăng', 'Moonlit Stag'),
      t(
        `Mẹ đã trở về Làng Ánh Đèn, nhưng ngoài thung lũng, những tán tử đằng tím vẫn đứng im dưới trăng khuyết. ${name} bước đi lần này không còn vì nỗi sợ.`,
        `Mother is home in Lantern Village, yet beyond the valley the wisteria hangs frozen beneath a crescent moon. This time ${name} walk${playerName ? 's' : ''} without fear.`,
      ),
      t(
        'Mỗi đóa hoa giữ một lời tự trách chưa nói. Hươu Trăng chạy vòng quanh viên tinh thể, không dám ngừng lại nghỉ.',
        'Every blossom holds an unspoken self-reproach. The Moonlit Stag circles the crystal, afraid to pause and rest.',
      ),
      t(
        'Dưới gốc tử đằng có hai chiếc đèn vỡ: một của người đi trước, một còn ấm dấu tay mẹ.',
        'Beneath the wisteria lie two cracked lamps: one from a keeper before, one still warm with Mother’s print.',
      ),
      t(
        `${name} nâng đèn lên ngang tầm mắt. Ánh vàng hòa cùng ánh trăng tím, soi rõ con đường không còn phải chạy vội.`,
        `${name} raise${playerName ? 's' : ''} the lamp. Gold meets violet moonlight, showing a path that no longer demands a sprint.`,
      ),
      t(
        `${name} ngồi xuống cạnh hồ hoa. Khi nhịp thở chậm lại, tiếng thì thầm tự trách dần hóa thành tiếng gió ru.`,
        `${name} sit${playerName ? 's' : ''} beside the blossoms. As breathing slows, harsh whispers soften into a lullaby.`,
      ),
      t(
        'Từng cánh tử đằng rơi như mưa sáng. Hươu Trăng gục đầu vào lòng cỏ ngủ sâu, để lộ tấm hải đồ hướng về biển sương.',
        'Wisteria petals fall like bright rain. The stag rests in the grass, revealing a sea chart pointing toward the mist.',
      ),
    ],
    [
      t('Bến Sương Mù', 'Mist Harbor'),
      t('Cá Voi Đèn Lồng', 'Lantern Whale'),
      t(
        'Biển sương nuốt chửng mọi ngọn hải đăng. Hàng chục con thuyền quay cuồng đuổi theo những đốm sáng giả mạo ngoài khơi.',
        'A sea of mist swallows the lighthouses. Boats circle wildly, chasing false beacons far offshore.',
      ),
      t(
        'Một con cá voi khổng lồ mang những chiếc lồng đèn cổ trên lưng. Nó bơi suốt trăm năm để tìm bến đỗ không ai còn nhớ tên.',
        'A vast whale bears ancient lanterns along its back, swimming a century for a harbor whose name was forgotten.',
      ),
      t(
        'Sương đặc đến mức không thấy mũi thuyền. Tiếng chuông bến vọng lại từ hai hướng trái ngược.',
        'The fog hides the bow. A harbor bell rings from two opposite directions.',
      ),
      t(
        `${name} buộc đèn lồng thành chuỗi dọc cầu gỗ. Bến cảng sáng rực, dẫn từng con thuyền về neo đậu bình yên.`,
        `${name} string${playerName ? 's' : ''} lanterns along the wooden pier. The harbor glows bright, guiding every boat safely home.`,
      ),
      t(
        `${name} thả neo một lúc, nhắm mắt lắng nghe hướng thủy triều. Dòng nước luôn biết đường về bờ.`,
        `${name} drop${playerName ? 's' : ''} anchor and listen${playerName ? 's' : ''} to the tide. The current always remembers the way to shore.`,
      ),
      t(
        'Cá voi thở ra một cột sáng ấm, làm tan cả lớp sương dày. Phía chân trời hiện ra đỉnh núi phủ ánh cực quang xanh.',
        'The whale breathes a column of warm mist that clears the sea. On the horizon rises a peak crowned with aurora.',
      ),
    ],
    [
      t('Đỉnh Sao Ngủ', 'Starrest Ridge'),
      t('Dư Ảnh Trì Trệ', 'Echo of Stillness'),
      t(
        `Nơi cao nhất thung lũng không hề lạnh lẽo. Hàng nghìn vì sao ngủ yên trong tuyết mềm, lắng nghe nhịp tim của Làng Ánh Đèn bên dưới.`,
        `The highest ridge is not cold. Thousands of stars rest in soft snow, listening to the heartbeat of Lantern Village below.`,
      ),
      t(
        'Dư Ảnh Trì Trệ bước ra từ bóng của mọi Người giữ đèn từng gồng gánh một mình. Nó không thù ghét ai — nó chỉ quá mệt mỏi.',
        'The Echo of Stillness steps from the shadow of every keeper who carried the dark alone. It holds no malice — only deep exhaustion.',
      ),
      t(
        `Bóng tối khẽ hỏi ${name}: “Khi cả thế giới trông chờ ánh sáng của bạn, bạn đặt nỗi mệt xuống đâu?”`,
        `The shadow whispers to ${name}: “When everyone waits for your light, where do you set your weariness down?”`,
      ),
      t(
        `${name} giơ cao chiếc đèn đã thắp lửa từ cả bảy người bạn làng. Đỉnh núi bừng sáng như một ngọn hải đăng ấm áp.`,
        `${name} lift${playerName ? 's' : ''} the lamp kindled by all seven village friends. The ridge shines like a warm lighthouse.`,
      ),
      t(
        `${name} đặt chiếc đèn xuống giữa tuyết, ngồi xuống bên cạnh bóng mình. Cả hai cùng lặng im nhìn bầu trời xoay chậm.`,
        `${name} set${playerName ? 's' : ''} the lamp in the snow and sit${playerName ? 's' : ''} beside the shadow, watching the slow sky together.`,
      ),
      t(
        'Dư Ảnh tan thành ánh sao dịu dàng trôi về thung lũng. Lần đầu tiên, mọi ngọn đèn cùng biết sáng — và cùng biết tắt để nghỉ ngơi.',
        'The Echo dissolves into gentle starlight drifting to the valley. For the first time, every lamp knows when to shine — and when to rest.',
      ),
    ],
  ];
}

export function motherNotes(t, playerName) {
  const name = playerName || t('con', 'little one');
  return [
    t(
      `Trang 1 (Rừng Mạch Nguồn): “Mẹ giấu chiếc guốc của Minh sau bụi rêu để nó không chạy theo mẹ vào sâu. Đừng trách mẹ nhé, ${name}. Nếu con tìm thấy hạt cây trong đèn, nhớ rằng nó không cần ánh lửa to — nó chỉ cần đều đặn.”`,
      `Page 1 (Heartwood): “I hid Minh’s wooden shoe by the moss so he wouldn’t follow me deep inside. Don’t be angry, ${name}. If you find the seed in the lantern, remember it doesn’t need a fierce flame — only a steady one.”`,
    ),
    t(
      'Trang 2 (Hồ Đèn Trôi): “Hôm qua mẹ thấy một người mẹ thả bảy ngọn đèn một lúc, rồi khóc kiệt sức trên bờ. Mẹ hiểu ra: thương người khác mà quên giữ hơi thở cho mình thì cả hai đều trôi lạc giữa hồ.”',
      'Page 2 (Lantern Lake): “Yesterday I saw a mother set seven lanterns adrift and collapse weeping on the bank. I realized: caring for others while forgetting your own breath leaves both adrift on the lake.”',
    ),
    t(
      'Trang 3 (Tháp Cát Vàng): “Mẹ hỏi người giữ tháp lần cuối ông ăn cơm nóng là khi nào. Ông cười buồn bảo không nhớ. Mẹ đã nhờ Bram rèn một chiếc chìa khóa đôi — nếu một ngày mẹ gục ngã, mong làng mình sẽ thay phiên nhau nghỉ ngơi.”',
      'Page 3 (Amber Spires): “I asked the keeper when he last ate a warm meal. He smiled sadly and couldn’t recall. I asked Bram to forge a shared key — if I ever stumble, I hope our village takes turns resting.”',
    ),
    t(
      `Trang 4 (Đèo Lặng Gió): “Trên cầu có một tấm ván trống dành cho người giữ đèn kế tiếp. Mẹ định xóa tên ${name} đi, nhưng gỗ cứng quá. Vậy thì mẹ xin lỗi trước nhé — đừng bước qua cầu một mình như mẹ đã làm.”`,
      `Page 4 (Stillwind Pass): “The bridge holds a blank plank for the next keeper. I tried to carve away ${name}’s name, yet the timber was too hard. Forgive me in advance — never cross this bridge alone the way I did.”`,
    ),
    t(
      'Trang 5 (Miệng Lò Đỏ): “Lò lửa không ăn than đâu, nó ăn nỗi lo lắng không ai chia sẻ. Nếu con đọc được dòng này, đừng phá xích bằng giận dữ. Hãy mang về nhà một bữa cơm còn nóng, và đánh thức mẹ dậy nhé.”',
      'Page 5 (Ember Caldera): “The furnace doesn’t burn coal — it burns unspoken worry. If you read this, don’t break the chain in anger. Bring home a warm meal, and wake me up.”',
    ),
    t(
      'Trang 6 (Thánh Địa Tử Đằng): “Trước khi về lò, mẹ từng ngồi dưới tán tử đằng này để khóc một lần thật đã. Hóa ra khóc không làm tắt đèn; nước mắt chỉ rửa sạch muội than bám trên mặt kính.”',
      'Page 6 (Wisteria Moonrise): “Before the furnace, I once sat under this wisteria and let myself cry. Tears never put the lamp out; they only wash the soot from its glass.”',
    ),
    t(
      'Trang 7 (Bến Sương Mù): “Có những ngày sương dày tới mức mẹ chẳng biết mình đi đúng đường chưa. Người lái đò dạy mẹ: khi không thấy bờ xa, chỉ cần giữ an toàn cho bước chân ngay trước mắt.”',
      'Page 7 (Mist Harbor): “Some days the mist grew so thick I couldn’t tell if I was heading right. The ferryman taught me: when the far shore vanishes, just keep the next step steady.”',
    ),
    t(
      `Trang 8 (Đỉnh Sao Ngủ): “Con làm tốt lắm, ${name}. Nhìn xuống Làng Ánh Đèn xem — ánh sáng không còn đến từ một người gồng gánh nữa, mà từ từng khung cửa sổ nhỏ đang chờ nhau về.”`,
      `Page 8 (Starrest Ridge): “You did well, ${name}. Look down at Lantern Village — the light no longer comes from one lonely shoulder, but from every small window waiting for each other to come home.”`,
    ),
  ];
}

export function petStories(t, playerName) {
  const name = playerName || t('bạn', 'you');
  return {
    ember: {
      name: t('Ember · Rồng lửa nhỏ', 'Ember · Little Flame Dragon'),
      rescue: t(
        'Từ khe đá ấm, một chú rồng đỏ bé xíu chui ra, dụi mũi vào chiếc đèn như tìm lại hơi ấm quen thuộc.',
        'From a warm crack in the stone, a tiny red dragon tumbles out and nudges your lantern like an old hearth.',
      ),
      note: t('“Nóng vừa đủ để sưởi ấm, không làm bỏng tay.”', '“Warm enough to comfort, never to burn.”'),
    },
    moss: {
      name: t('Moss · Rùa mai rêu', 'Moss · Moss-Shell Turtle'),
      rescue: t(
        'Dưới lớp gai khô, chú rùa nhỏ mang mầm cây xanh trên mai chậm rãi bò về phía tay bạn. Nhịp thở của nó chậm và rất yên.',
        'Beneath dry thorns, a small turtle bearing a green sprout crawls calmly toward your hand. Its breathing is slow and peaceful.',
      ),
      note: t('“Đi chậm cũng tới — miễn là không bỏ cuộc.”', '“Slow still arrives — as long as you stay gentle.”'),
    },
    lumi: {
      name: t('Lumi · Cáo lửa đuôi trắng', 'Lumi · Lantern-Tail Fox'),
      rescue: t(
        'Chú cáo cam lạc giữa sương hồ chạy tới cọ đuôi sáng vào gấu áo bạn, mừng rỡ như gặp lại người nhà.',
        'A little orange fox lost in the lake mist darts forward and brushes its bright tail against your cloak.',
      ),
      note: t('“Ánh sáng nhỏ dẫn qua đoạn sương dài nhất.”', '“A small spark crosses the longest fog.”'),
    },
    astra: {
      name: t('Astra · Cú mèo mắt vàng', 'Astra · Golden-Eyed Owl'),
      rescue: t(
        'Mắc kẹt giữa những bánh răng cũ của Tháp Cát, chú cú khẽ rũ bụi và đậu gọn lên vai bạn, đôi mắt vàng soi rõ mọi lối tắt.',
        'Caught among old tower gears, the owl shakes off golden dust and settles on your shoulder, eyes gleaming softly.',
      ),
      note: t('“Nhìn xa hơn khi biết dừng lại quan sát.”', '“You see further once you pause to look.”'),
    },
    clover: {
      name: t('Clover · Thỏ tuyết hiền lành', 'Clover · Snowfield Rabbit'),
      rescue: t(
        `Nép dưới lớp tuyết ở Đèo Lặng Gió, chú thỏ trắng run nhẹ rồi nằm ngoan trong lòng bàn tay ${name}, sưởi ấm cả đôi tay cóng.`,
        `Tucked beneath Stillwind snow, a tiny white rabbit trembles before curling safely in ${playerName ? name + '’s' : 'your'} palms.`,
      ),
      note: t('“Dịu dàng với chính mình cũng là một sức mạnh.”', '“Gentleness with yourself is its own strength.”'),
    },
  };
}

export function tripPostcards(t, playerName) {
  const name = playerName || t('bạn', 'you');
  return [
    t(
      `Bạn đồng hành tha về một chiếc lá phong ép khô kẹp mảnh giấy của người lái đò: “Hôm nay nước sông trong lắm!”`,
      `Your companion brings back a pressed maple leaf and a note from the ferryman: “The river ran crystal clear today!”`,
    ),
    t(
      `Chuyến đi mang về 4 khúc gỗ thơm mùi thông và một sợi ruy băng vàng người giữ tháp gửi tặng ${name}.`,
      `The trip yields four cedar logs and a golden ribbon sent to ${name} by the tower keeper.`,
    ),
    t(
      'Nó tìm thấy một viên sỏi nhẵn bên suối có khắc hình ngọn đèn nhỏ, rồi ngoan ngoãn đặt cạnh cửa nhà.',
      'It found a smooth river stone etched with a tiny lantern and placed it softly beside your doorstep.',
    ),
    t(
      'Trên bộ lông còn vương mùi hoa tử đằng và hơi sương sớm từ đỉnh núi phía xa.',
      'Its coat still carries the scent of wisteria blossoms and morning mist from the distant peaks.',
    ),
  ];
}

export function trialLore(t) {
  return {
    event: {
      title: t('Sự kiện tuần · Dư âm thung lũng', 'Weekly event · Valley echoes'),
      desc: t(
        'Mỗi tuần, một dư âm từ hành trình trỗi dậy ở cổng bắc. Tinh thần đồng đội của Hội quán sẽ truyền thêm sức mạnh trực tiếp vào chiếc đèn của bạn.',
        'Each week an echo rises beyond the north gate. Your guild’s shared spirit flows straight into your lantern.',
      ),
    },
    dungeon: {
      title: t('Hang động ngày · Mạch rễ sâu', 'Daily dungeon · Deep root cavern'),
      desc: t(
        'Dưới lòng Cây Sinh Mệnh có những rễ cây giữ lại ký ức cũ. Mỗi ngày chỉ mở một lượt khám phá nhẹ nhàng để thu gỗ và bảo vật.',
        'Beneath the Life Tree old roots hold quiet memories. One gentle dive opens each day for wood and relics.',
      ),
    },
    legend: {
      title: t('Thử thách huyền thoại · Người giữ đèn đầu tiên', 'Legendary quest · The first keeper'),
      desc: t(
        'Từ thuở chưa có Làng Ánh Đèn, bóng dáng Người giữ đèn đầu tiên vẫn canh giữ ngọn lửa gốc nơi Miệng Lò Đỏ — chờ người biết chia sẻ ánh sáng vượt qua.',
        'Before Lantern Village existed, the first keeper guarded the origin flame at the caldera — waiting for someone who knows how to share the light.',
      ),
    },
  };
}

export function guildBossLore(t) {
  return [
    t('Mạch nguồn trong rừng đang nghẽn. Những bước chân đều đặn của cả đội sẽ khơi thông dòng nước.', 'The forest spring is slowed. Steady steps from your team open the flow again.'),
    t('Sương dày phủ kín Hồ Đèn Trôi. Mỗi lượt tập trung và nghỉ đúng giờ thắp thêm một phao sáng.', 'Heavy mist blankets Lantern Lake. Each focus session and rest lights another beacon.'),
    t('Bánh răng Tháp Cát quay nặng nề. Chia phiên trực cùng nhau giúp cả thung lũng đỡ kiệt sức.', 'The tower gears grind heavy. Sharing the watch keeps the valley from burning out.'),
    t('Gió tuyết chặn ngang Đèo Lặng Gió. Không ai phải leo đỉnh một mình khi đồng đội cùng giữ dây.', 'Snow sweeps Stillwind Pass. No one climbs alone while teammates hold the rope.'),
    t('Lò Đỏ nóng bức vì giữ kín quá lâu. Mọi lượt nghỉ hợp lý và tập luyện đều làm dịu ngọn lửa.', 'The caldera overheats when held in silence. Every healthy break and session cools its roar.'),
  ];
}

export function npcBonds(t, playerName) {
  const name = playerName || t('cháu', 'you');
  return {
    Auren: {
      2: t(
        '“Trước mẹ cháu, ta từng là Người giữ đèn. Ta nghĩ phải thức trắng mỗi đêm mới bảo vệ được làng — cho đến khi mẹ cháu cầm lấy chiếc đèn và bảo: ‘Bác nghỉ đi, đến phiên cháu.’ Từ đó ta hiểu, ánh đèn bền nhất khi biết truyền tay nhau.”',
        '“Before your mother, I was the keeper. I thought staying awake every night kept the village safe — until she took the lamp and said, ‘Rest now, it is my turn.’ That taught me light endures best when passed hand to hand.”',
      ),
      3: t(
        `“Ta đã ghi tên ${name} vào trang đẹp nhất của Biên niên sử — không phải vì cháu đánh thắng bao nhiêu linh thú, mà vì cháu biết quay về làng mỗi ngày. Tối nay mình cùng thắp đèn ở thư viện nhé.”`,
        `“I wrote ${playerName ? name + '’s' : 'your'} name on the finest page of the chronicle — not for the beasts vanquished, but for returning gently each day. Tonight let us keep the library lamp lit together.”`,
      ),
    },
    Bram: {
      2: t(
        '“Nói nhỏ nhé: thanh kiếm Milo đưa cháu hồi đầu là do mẹ cháu nhờ ta rèn từ mảnh quặng sao rơi sau vườn. Bà dặn rèn nhẹ tay thôi — ‘Để con cầm không bị nặng vai.’ Ta cứ nhớ mãi câu ấy.”',
        '“Between us: the blade Milo handed you was forged by me from star ore your mother found behind the garden. She told me to keep it light — ‘So my child’s shoulders won’t ache.’ I never forgot that.”',
      ),
      3: t(
        '“Lò rèn cũng phải có lúc nguội than thì thép mới dẻo. Người cũng vậy. Khi nào mỏi tay, cứ ghé ngồi bên đống lửa với ta một lát, không cần rèn gì cả.”',
        '“Even a forge needs cool embers so steel stays supple. People are no different. Whenever your arms tire, come sit by the hearth with me — no hammering required.”',
      ),
    },
    Milo: {
      2: t(
        '“Ta giữ giùm mẹ cháu không chỉ mỗi thanh kiếm, mà cả một túi hạt giống nhỏ. Bà bảo bán đồ gì cũng được, miễn đừng bán rẻ giấc ngủ và bữa sáng của mình. Nghe buồn cười mà đúng phết đấy!”',
        '“Your mother left me more than that blade — she left a pouch of seeds. She said sell whatever you must, just never trade away your sleep or breakfast. Sounds funny, turns out it’s gold!”',
      ),
      3: t(
        '“Tiệm Milo chẳng giàu nhất vùng, nhưng ai ghé cũng được gửi nhờ ít đồ và nghe chuyện vui. Cháu là khách ruột số một rồi đấy, lần sau nhớ lấy giá hữu nghị nhé!”',
        '“Milo’s isn’t the richest shop around, yet every traveler leaves lighter than they came. You’re officially our favorite regular!”',
      ),
    },
    Hana: {
      2: t(
        '“Cái công thức táo nấu cam trong sổ bếp là của mẹ cháu chỉ ta hồi năm hạn. Bà bảo không cần mâm cao cỗ đầy, chỉ một bát súp ấm đúng lúc là giữ được cả người thương ở lại.”',
        '“That apple-orange compote recipe came from your mother during the dry year. She said you don’t need a grand feast — one warm bowl at the right hour keeps someone going.”',
      ),
      3: t(
        `“Bao giờ hành trình xong hẳn, ${name} kéo cả làng sang nhà bếp nhé! Ta nấu một nồi lớn nhất lịch sử Làng Ánh Đèn, cả mẹ cháu và bé Minh đều ngồi ăn khi cơm còn nóng hổi.”`,
        `“When the road settles, bring the whole village to the kitchen! I’ll cook the biggest pot Lantern Village has ever seen — hot rice for you, Mother, and Minh.”`,
      ),
    },
    Lyra: {
      2: t(
        '“Thú thật hồi mới mở trạm chăm sóc, ta từng tự ép mình phải chữa lành cho tất cả mọi người mà chẳng dám nghỉ lấy một ngày. Chính mẹ cháu là người kéo rèm cửa sổ lại và đặt tách trà bạc hà trước mặt ta.”',
        '“Truthfully, when I first opened the clinic I tried to heal everyone without taking a single day off. Your mother drew the curtain shut and placed a cup of mint tea right in front of me.”',
      ),
      3: t(
        '“Chăm sóc không phải cuộc chạy đua. Dù hôm nay cháu tiến được năm bước hay chỉ đủ sức thở sâu và nghỉ ngơi, Trạm chăm sóc vẫn luôn giữ một ghế ấm cho cháu.”',
        '“Care is never a race. Whether today held five bold steps or one quiet breath of rest, this clinic keeps a warm chair for you.”',
      ),
    },
    Kael: {
      2: t(
        '“Bóng Tối Trì Trệ không mạnh vì nó hung dữ — nó mạnh khi mỗi người trong đội cứ tưởng mình phải gánh hết một mình. Tấm bản đồ cũ cháu tìm lại giúp ta hiểu đường tuần tra phải nối liền mọi mái nhà.”',
        '“The Shadow of Stillness isn’t fierce — it grows whenever teammates think they must carry the watch alone. The old chart you found reminded me patrol routes exist to connect every home.”',
      ),
      3: t(
        `“Hội quán không đo giá trị bằng thành tích cao nhất, mà bằng số lần mình quay lại hỏi thăm nhau. Cảm ơn ${name} đã giữ nhịp cùng cả đội!”`,
        `“Our guild doesn’t measure worth by peak scores, but by how often we show up for one another. Thank you for keeping the rhythm with us, ${name}!”`,
      ),
    },
    Sori: {
      2: t(
        '“Chợ ven sông mỗi sáng rộn ràng lắm! Hồi mẹ cháu còn hay qua cầu mua cam, bà luôn chỉ cách nhìn vết lõm trên vỏ và nhắc: trái nào chín vừa thì để dành ăn tươi, trái nào héo thì đừng cố giữ.”',
        '“The riverside market wakes up bright every morning! When your mother crossed the bridge for oranges, she showed me how to spot fresh fruit — keep what nourishes, let go of what’s bruised.”',
      ),
      3: t(
        '“Khách quen của quầy Sori giờ toàn gọi tên cháu đấy! Nhờ cháu chọn trái kỹ mà quầy hàng lúc nào cũng tươi ngon, Hana nấu súp cũng thơm lừng cả bờ sông.”',
        '“Half the riverside regulars ask for you now! Thanks to your careful sorting, our stall stays bright and Hana’s kitchen smells wonderful across the water.”',
      ),
    },
  };
}

export function familyDialog(t, playerName, stage = 0, choices = [], prestige = 0, act2 = false, room = 'home') {
  const minhCall = playerName || t('anh/chị', 'you');
  const motherCall = playerName || t('con', 'you');
  const minhLines = [
    t(
      `“Chiếc guốc nhỏ ở Rừng Mạch Nguồn đúng là của em! Em để đây giữ bên giường để nhắc mình luôn ở nhà chờ ${minhCall} về an toàn.”`,
      `“That little wooden shoe from Heartwood really was mine! I keep it beside the bed while waiting for ${minhCall} to come home safe.”`,
    ),
    t(
      `“Hôm qua em gấp ba chiếc thuyền giấy thả ngoài suối rồi. Hy vọng chúng trôi tới Hồ Đèn Trôi để cổ vũ ${minhCall}!”`,
      `“I folded three paper boats by the creek yesterday. I hope they drift all the way to Lantern Lake to cheer ${minhCall} on!”`,
    ),
    t(
      `“${playerName ? playerName + ' ơi' : 'Anh/chị ơi'}, chú Bram cho em mượn kính lúp đọc chữ trên chìa khóa cũ. Mẹ dặn nhớ ngủ sớm trước khi sao mọc nhé!”`,
      '“Bram lent me his magnifying glass to read the old key. Mother wrote that we should rest before the stars climb too high!”',
    ),
    t(
      '“Gió ngoài kia lạnh lắm phải không? Em treo thêm một chiếc đèn nhỏ bên cửa sổ rồi, nhìn từ Đèo Lặng Gió chắc thấy ngay đấy.”',
      '“Is the pass freezing out there? I hung an extra lantern by the window so you can spot home from Stillwind!”',
    ),
    t(
      '“Mẹ về rồi! Bây giờ nhà mình đông vui quá. Em đang tập nấu cháo với cô Hana để đãi cả nhà bữa sáng đầu tiên!”',
      '“Mother is home! Our house feels so warm again. I’m learning porridge with Hana to cook everyone’s first breakfast!”',
    ),
    t(
      `“Hoa tử đằng tím ở thung lũng xa chắc đẹp lắm! Khi nào ${minhCall} đi về, kể em nghe chuyện Hươu Trăng nhé!”`,
      `“The purple wisteria beyond the valley must be so pretty! When ${minhCall} get${playerName ? 's' : ''} back, tell me about the Moonlit Stag!”`,
    ),
    t(
      '“Chú Sori gửi ít cam ngon lắm. Em để dành sẵn một phần đợi người giữ đèn về từ Bến Sương Mù!”',
      '“Sori sent over sweet oranges. I saved some for when our lantern keeper returns from Mist Harbor!”',
    ),
    t(
      `“Cả thung lũng sáng lấp lánh rồi! Em rất tự hào vì ${minhCall} luôn biết quay về nghỉ cùng gia đình.”`,
      `“The whole valley is sparkling now! I’m so proud that ${minhCall} always come${playerName ? 's' : ''} home to rest with us.”`,
    ),
  ];
  const chapterIdx = Math.min(7, Math.max(0, Math.floor((stage - 10) / 10)));
  const where = room === 'garden' ? t('ở vườn', 'in the garden') : t('ở nhà', 'at home');
  const motherText =
    stage >= 80
      ? t(
          `“Cả thung lũng đều sáng dịu dàng rồi. Từ nay ${motherCall} không phải mang ngọn đèn nặng trĩu nữa — mình cùng giữ, cùng nghỉ, cùng lớn lên nhé.”`,
          `“The whole valley glows softly now. You never have to carry a heavy lamp again — we shine, rest, and grow together.”`,
        )
      : act2 || stage > 50
        ? t(
            `“Đi thong thả thôi nhé, ${motherCall}. Ngoài thung lũng dù sương dày tới đâu, mẹ vẫn giữ ấm chiếc đèn này ${where} đợi con về.”`,
            `“Take your time out there, ${motherCall}. No matter how thick the mist grows beyond the valley, I’m keeping our hearth warm ${where} for you.”`,
          )
        : stage >= 50
          ? t(
              `“Cảm ơn ${motherCall} đã mang bữa cơm nóng đánh thức mẹ. Nếu con đã sẵn sàng bước ra ngoài thung lũng tới Thánh Địa Tử Đằng, mình có thể mở Phần II ngay bên dưới — mẹ sẽ ${where} giữ đèn đợi con.”`,
              `“Thank you for waking me with a warm meal. Whenever you’re ready to step beyond the valley toward Wisteria Moonrise, you can begin Act II below — I’ll keep our lamp lit ${where}.”`,
            )
          : '';

  const visitorText =
    choices[3] === 'light'
      ? t(
          'Khách từ Đèo Lặng Gió · “Tấm áo ấm và ánh đèn dọc quảng trường làm chúng tôi nhớ mãi. Hôm nay cả nhóm ghé làng mang theo ít trà thảo mộc biếu mọi người!”',
          'Traveler from Stillwind · “We never forgot the warm coats and plaza lanterns. We brought herbal tea back for the whole village!”',
        )
      : choices[2] === 'light'
        ? t(
            'Người giữ tháp · “Nhờ cả làng chia phiên trực mà tôi mới được ngủ một giấc ngon như thế! Đèn lồng ở đây đẹp thật đấy.”',
            'Tower Keeper · “Thanks to everyone sharing the watch, I finally slept soundly! Your village lanterns are lovely.”',
          )
        : choices[1] === 'light'
          ? t(
              'Người lái đò · “Từ đêm ngọn đèn sáng trên cột buồm, thuyền nào cũng tìm về đúng bến. Tôi ghé thăm làng để nói lời cảm ơn.”',
              'Ferryman · “Since the lamp shone from the mast, every boat found its pier. I sailed over just to say thank you.”',
            )
          : choices[0] === 'light'
            ? t(
                'Người làng Mạch Nguồn · “Ánh đèn trong đường hầm đã đưa bọn trẻ về nhà an toàn. Hôm nay tôi mang bánh mật ong ghé cảm ơn người giữ đèn!”',
                'Heartwood villager · “Your lantern in the tunnel led the children home safely. I brought honey cakes to thank our keeper!”',
              )
            : t(
                'Khách ven sông · “Làng mình yên ả lạ thường — nghe rõ cả tiếng nước chảy dưới rễ cây. Tôi ghé qua ngồi nghe gió cùng mọi người một lát.”',
                'Riverside listener · “Your village feels wonderfully quiet — you can hear water flowing beneath the roots. I stopped by just to rest and listen awhile.”',
              );

  const prestigeNote =
    prestige > 0
      ? {
          Auren: t(
            `“Vòng đèn thứ ${prestige + 1} rồi đấy. Bác vẫn nhận ra ánh ấm trong tay cháu — lần này mình đi thong thả và ngắm kỹ hơn nhé.”`,
            `“Lantern cycle ${prestige + 1}. I still recognize the warmth in your hand — let us walk more gently this time.”`,
          ),
          dragon: t(
            `Rồng Tro khẽ mỉm cười: “Ta nhớ hơi ấm của ngọn đèn ấy. Lần này ngươi quay lại không phải vì sợ hãi, phải không?”`,
            `The Ash Dragon murmurs: “I remember that lamp’s warmth. This time you returned without fear, didn’t you?”`,
          ),
        }
      : null;

  return {
    Minh: minhLines[chapterIdx],
    Mother: motherText,
    Sori: t(
      '“Quả tươi ở chợ ven sông lúc nào cũng vừa hái lúc bình minh. Phân loại đúng để mang về cho cô Hana làm sinh tố hoặc táo nấu cam nhé!”',
      '“Our riverside fruit is picked at sunrise. Sort it right and take it back to Hana for smoothies or warm compote!”',
    ),
    Visitor: visitorText,
    prestigeNote,
  };
}

export function epilogueData(t, playerName, p) {
  const name = playerName || t('Bạn', 'You');
  const act1Choices = (p.choices || []).slice(0, 5);
  const lightCount = act1Choices.filter((v) => v === 'light').length;
  const allFriends = ['Auren', 'Hana', 'Bram', 'Lyra', 'Kael', 'Milo', 'Sori'].every((n) => p.friends?.[n]);
  const secret = (p.memories?.length || 0) >= 5 && allFriends && lightCount >= 2 && lightCount <= 3;

  if (p.stage >= 80) {
    return {
      kind: 'act2',
      title: t('Thung Lũng Trăm Đèn', 'Valley of a Hundred Lamps'),
      body: t(
        `Trên đỉnh Sao Ngủ, ánh cực quang xanh hòa vào hàng trăm ngọn đèn trôi lên từ Làng Ánh Đèn, Hồ Đèn Trôi và Bến Sương Mù. Mẹ, Minh, Auren, Hana, Lyra, Bram, Milo, Kael và Sori cùng ngước nhìn. Không còn ai phải gánh bóng tối một mình nữa.`,
        `Above Starrest Ridge, green aurora blends with hundreds of lamps rising from Lantern Village, Lantern Lake, and Mist Harbor. Mother, Minh, and all seven village friends look up together. No one carries the dark alone anymore.`,
      ),
      closing: t(
        '“Ánh đèn đẹp nhất không phải ngọn sáng nhất — mà là những ngọn biết thay phiên nhau nghỉ ngơi.”',
        '“The finest light is never the brightest one — it is the ones that take turns resting.”',
      ),
    };
  }

  if (secret) {
    return {
      kind: 'secret',
      title: t('Bình minh cả làng (Kết ẩn)', 'Village Dawn (Secret Ending)'),
      body: t(
        `Nhờ thu thập đủ ký ức của mẹ và kết nối cả bảy mái nhà, ${name} không phải bước vào Miệng Lò Đỏ một mình. Minh, Auren, Lyra, Hana, Bram, Milo và Kael cùng giơ đèn lẫn lắng nghe nhịp đất — ngọn lửa dịu lại trong tiếng cười ấm áp.`,
        `Having gathered Mother’s lost pages and united every home, ${name} did not enter Ember Caldera alone. Minh and every village friend raised their lamps and listened to the earth — softening the furnace with shared warmth.`,
      ),
      closing: t(
        '“Mình không cần chọn giữa chiếu sáng hay lắng nghe. Mình có thể làm cả hai, cùng nhau.”',
        '“We never had to choose between shining and listening. We can do both, together.”',
      ),
    };
  }

  if (lightCount >= 3) {
    return {
      kind: 'light',
      title: t('Đêm hội nghìn đèn', 'Festival of lights'),
      body: t(
        `${name} bẻ khóa lò. Mỗi nhà góp một đèn, đủ sáng đến bình minh. Lần đầu tiên, mẹ ngồi xuống ăn cùng cả nhà khi cơm còn nóng.`,
        `${name} break${playerName ? 's' : ''} the lock. Each house lends a lamp until dawn. For once Mother joins the family while the rice is still warm.`,
      ),
      closing: t(
        '“Ngày mai ai giữ đèn hả mẹ?” — “Mai mình cùng giữ.”',
        '“Who will keep the light tomorrow?” — “We will, together.”',
      ),
    };
  }

  return {
    kind: 'listen',
    title: t('Khu vườn biết ngủ', 'The sleeping garden'),
    body: t(
      `${name} gieo hạt. Rễ cây ôm lấy lò, hoa chỉ nở ban ngày. Tối ấy mẹ dạy ${name} nhận ra từng chòm sao trên bầu trời đã lâu không còn tối.`,
      `${name} plant${playerName ? 's' : ''} the seed. Roots cradle the furnace and flowers bloom by day. That night Mother teaches ${name} the stars in a sky that has finally gone dark.`,
    ),
    closing: t(
      '“Ngày mai ai giữ đèn hả mẹ?” — “Mai mình cùng giữ.”',
      '“Who will keep the light tomorrow?” — “We will, together.”',
    ),
  };
}
