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

export function sideQuestCatalog(t, playerName, stage = 0) {
  const name = playerName || t('cháu', 'you');
  return {
    spring_stones: {
      id: 'spring_stones',
      title: t('Ba viên đá mạch nguồn', 'Three Spring Stones'),
      giver: 'Auren',
      reward: t('+35 XP · +25 ◉ · +3 gỗ', '+35 XP · +25 ◉ · +3 wood'),
      intro: t(
        '“Mạch nước quanh làng đang đổi nhịp. Cháu tìm giúp ta ba viên đá khắc dấu suối cổ nằm rải rác trong làng nhé.”',
        '“The village spring is shifting its rhythm. Could you gather three carved spring stones scattered across the village?”',
      ),
      steps: [
        {
          room: 'village', x: 364, y: 188,
          label: t('Đá rêu bên giếng', 'Mossy Well Stone'),
          text: t(
            'Dưới chân bậc đá gần Cây Sinh Mệnh, một viên cuội xanh còn ẩm lạnh khẽ ngân lên khi chạm ánh đèn.',
            'Beneath the steps by the Life Tree, a cool green pebble hums faintly as lantern light touches it.',
          ),
        },
        {
          room: 'village', x: 560, y: 174,
          label: t('Đá nhịp cầu đông', 'East Bridge Stone'),
          text: t(
            'Sát thành cầu hướng ra chợ ven sông, viên đá thứ hai mang vết khắc hình giọt nước hướng ngược dòng.',
            'Beside the bridge toward the riverside market, the second stone bears a droplet carved upstream.',
          ),
        },
        {
          room: 'village', x: 320, y: 132,
          label: t('Đá cổng bắc', 'North Gate Stone'),
          text: t(
            'Gần lối ra cổng bắc, viên đá cuối cùng ấm như vừa phơi nắng sáng. Ba viên ghép lại thành vòng mạch nguồn hoàn chỉnh.',
            'Near the north gate, the final stone feels warm as morning sun. All three fit into a quiet ring.',
          ),
        },
      ],
      turnIn: t(
        '“Tốt lắm! Đặt chúng quanh rễ Cây Sinh Mệnh là nước sẽ chảy đều suốt mùa khô.”',
        '“Splendid! Set beside the Life Tree roots, they will keep the spring steady through the dry season.”',
      ),
      done: t('Ba viên đá mạch nguồn đã sáng dịu bên gốc cây.', 'Three spring stones glow softly by the roots.'),
    },
    firefly_jar: {
      id: 'firefly_jar',
      title: t('Lọ đom đóm đêm hè', 'Jar of Summer Fireflies'),
      giver: stage < 10 ? 'Auren' : 'Minh',
      reward: t('+30 XP · +20 ◉ · +2 gỗ', '+30 XP · +20 ◉ · +2 wood'),
      intro: stage < 10
        ? t(
            '“Bé Minh muốn giữ một lọ đom đóm đặt cạnh cửa sổ cho đỡ sợ bóng tối. Cháu gom ba cụm sáng nhỏ quanh quảng trường nhé.”',
            '“Little Minh wants a jar of fireflies by the window to keep the dark gentle. Gather three clusters around the square.”',
          )
        : t(
            `“${name} ơi, em muốn làm một chiếc đèn đom đóm bé xíu đặt trên bàn! Tìm giúp em ba đốm sáng ngoài làng nhé!”`,
            '“I want to make a tiny firefly jar for our windowsill! Could you find three glowing clusters in the village?”',
          ),
      steps: [
        {
          room: 'village', x: 396, y: 188,
          label: t('Cụm sáng dưới tán cây', 'Tree-Shade Glow'),
          text: t(
            'Dưới tán Cây Sinh Mệnh, vài con đom đóm vàng chậm rãi đáp vào miệng lọ thủy tinh mà không hề hoảng sợ.',
            'Beneath the Life Tree, golden fireflies drift calmly into the glass jar without fear.',
          ),
        },
        {
          room: 'village', x: 462, y: 162,
          label: t('Cụm sáng bờ rào đông', 'East Fence Glow'),
          text: t(
            'Dọc hàng rào gỗ phía đông, ánh xanh lục nhấp nháy như những nốt nhạc bé xíu trôi giữa cỏ đêm.',
            'Along the eastern fence, tiny green sparks blink like musical notes resting in the grass.',
          ),
        },
        {
          room: 'village', x: 168, y: 168,
          label: t('Cụm sáng lối tây', 'West Path Glow'),
          text: t(
            'Gần mái nhà phía tây, cụm đom đóm cuối cùng hòa vào lọ tạo thành quầng sáng ấm áp vừa đủ.',
            'By the western cottages, the last cluster completes a soft, steady lantern glow.',
          ),
        },
      ],
      turnIn: stage < 10
        ? t('“Minh sẽ mừng lắm đây. Ánh sáng nhỏ nhưng đủ ru cả đêm yên lành.”', '“Minh will be delighted. A small glow is plenty for a peaceful night.”')
        : t('“Oa, đẹp quá! Tối nay em mở hé nắp lọ để chúng bay về vườn khi trời sáng nhé!”', '“Whoa, so pretty! I’ll crack the lid open at dawn so they fly back to the garden!”'),
      done: t('Lọ đom đóm đang tỏa sáng êm dịu bên bệ cửa.', 'The firefly jar shimmers gently by the sill.'),
    },
    drought_soup: {
      id: 'drought_soup',
      title: t('Nồi súp ngày hạn', 'Dry-Season Soup'),
      giver: 'Hana',
      reward: t('+35 XP · +25 ◉ · +1 ⚡', '+35 XP · +25 ◉ · +1 ⚡'),
      intro: t(
        '“Trời khô lâu làm ai cũng mỏi. Cháu ghé đầu làng và chợ ven sông lấy giúp cô ba nguyên liệu thơm cho nồi súp ấm nhé.”',
        '“This dry spell wears everyone down. Bring me three fragrant ingredients from the village and riverside market.”',
      ),
      steps: [
        {
          room: 'village', x: 536, y: 178,
          label: t('Bó sả bờ đông', 'Lemongrass Stalks'),
          text: t(
            'Cạnh lối ra cầu đông mọc một khóm sả thơm dịu. Cắt vài nhánh tươi vẫn còn đọng sương sáng.',
            'Near the east bridge grows a fragrant clump of lemongrass, still fresh with morning dew.',
          ),
        },
        {
          room: 'market', x: 295, y: 198,
          label: t('Củ gừng quầy gia vị', 'Ginger Root'),
          text: t(
            'Trên tấm khăn vải ở chợ ven sông có những củ gừng vàng ươm, cay nhẹ giúp ấm bụng cả buổi chiều.',
            'On a woven cloth at the market sit bright ginger roots, gently warming for cool evenings.',
          ),
        },
        {
          room: 'market', x: 155, y: 196,
          label: t('Nấm rơm sớm mai', 'Morning Mushrooms'),
          text: t(
            'Gần bậc đá bến sông, người bán hàng để dành sẵn giỏ nấm ngọt thơm cho nồi súp của cô Hana.',
            'By the riverside steps, a vendor kept a sweet basket of morning mushrooms aside for Hana.',
          ),
        },
      ],
      turnIn: t(
        '“Thơm nức mũi luôn! Cô múc sẵn cho cháu một bát nóng hổi để tiếp thêm năng lượng nhé.”',
        '“Smells heavenly! Here is a steaming bowl to restore your energy right away.”',
      ),
      done: t('Nồi súp ngày hạn đã tỏa hương khắp xóm bếp.', 'The dry-season soup warms the whole kitchen lane.'),
    },
    star_shards: {
      id: 'star_shards',
      title: t('Mảnh sao rơi ngoài cổng', 'Fallen Star Shards'),
      giver: 'Bram',
      reward: t('+40 XP · +30 ◉ · +4 gỗ', '+40 XP · +30 ◉ · +4 wood'),
      intro: t(
        '“Đêm qua có vệt sao băng xẹt ngang cổng bắc. Cháu nhặt giúp ta ba mảnh kim loại sáng nhé, thép sẽ dẻo lắm đây.”',
        '“A shooting star crossed the north gate last night. Gather three glowing shards for my forge.”',
      ),
      steps: [
        {
          room: 'village', x: 294, y: 128,
          label: t('Mảnh sao trước cổng', 'Gatefront Shard'),
          text: t(
            'Sát nền đá cổng bắc, một mảnh thép xanh nhỏ xíu phản chiếu ánh đèn như giọt ngân hà.',
            'Against the north gate stone rests a sliver of blue ore gleaming like a drop of starlight.',
          ),
        },
        {
          room: 'field', x: 148, y: 224,
          label: t('Mảnh sao bờ trái', 'West Trail Shard'),
          text: t(
            'Ẩn giữa đám cỏ rìa trái con đường hành trình, mảnh thứ hai vẫn ngân khẽ như chuông gió.',
            'Hidden along the left edge of the trail, the second shard hums softly like a wind chime.',
          ),
        },
        {
          room: 'field', x: 332, y: 224,
          label: t('Mảnh sao bờ phải', 'East Trail Shard'),
          text: t(
            'Gần gốc cây phía phải, mảnh sao cuối cùng ánh lên sắc vàng hổ phách — đủ để Bram thử lửa.',
            'Beside a root on the right, the final shard glows amber — plenty for Bram’s anvil.',
          ),
        },
      ],
      turnIn: t(
        '“Đẹp hơn cả quặng núi! Ta chia lại cháu ít gỗ sồi tốt và xu công nhé.”',
        '“Finer than mountain ore! Take these oak logs and coins for the climb.”',
      ),
      done: t('Ba mảnh sao đã nguội yên bên đe rèn của Bram.', 'Three star shards rest beside Bram’s anvil.'),
    },
    village_patrol: {
      id: 'village_patrol',
      title: t('Vòng tuần tra an lành', 'Peaceful Village Patrol'),
      giver: 'Kael',
      reward: t('+35 XP · +25 ◉ · +2 gỗ', '+35 XP · +25 ◉ · +2 wood'),
      intro: t(
        '“Hội quán cần kiểm tra ba chốt gác quanh làng trước khi tối. Đi một vòng thong thả cho đội yên tâm nhé.”',
        '“The guild checks three quiet posts around the village before dusk. Take a calm lap for the team.”',
      ),
      steps: [
        {
          room: 'village', x: 135, y: 162,
          label: t('Chốt đèn phía tây', 'West Lantern Post'),
          text: t(
            'Chốt phía tây ngay ngắn, gió thổi nhẹ qua hàng rào. Một dải ruy băng xanh buộc sẵn báo hiệu bình yên.',
            'The west post stands tidy in the breeze. A blue ribbon flutters cleanly to signal all clear.',
          ),
        },
        {
          room: 'village', x: 320, y: 124,
          label: t('Chốt cổng bắc', 'North Gate Post'),
          text: t(
            'Cánh cổng bắc vững chãi, dấu chân người đi rừng nối về ngay ngắn. Chốt này hoàn toàn an toàn.',
            'The north gate holds steady with neat tracks leading home. Everything here is calm.',
          ),
        },
        {
          room: 'village', x: 546, y: 176,
          label: t('Chốt cầu phía đông', 'East Bridge Post'),
          text: t(
            'Ánh đèn trên cầu đông phản chiếu xuống dòng nước êm. Vòng tuần tra hôm nay khép lại thật nhẹ nhàng.',
            'Bridge lamps shimmer over calm water. Today’s patrol closes on a peaceful note.',
          ),
        },
      ],
      turnIn: t(
        '“Cả ba chốt đều ổn! Cảm ơn cháu đã giữ nhịp an toàn cho cả mái nhà làng mình.”',
        '“All three posts clear! Thank you for keeping a steady watch over our homes.”',
      ),
      done: t('Báo cáo tuần tra đã được ghim gọn trên bảng Hội quán.', 'Patrol log pinned neatly on the guild board.'),
    },
    calming_herbs: {
      id: 'calming_herbs',
      title: t('Ba lá thảo mộc dịu lòng', 'Three Calming Herbs'),
      giver: 'Lyra',
      reward: t('+35 XP · +20 ◉ · Bình hồi phục', '+35 XP · +20 ◉ · Tonic'),
      intro: t(
        '“Trạm chăm sóc sắp hết trà thảo mộc ấm. Cháu tìm giúp ta ba nhánh lá tươi bên bếp và quanh làng nhé.”',
        '“The clinic is low on warm herbal tea. Gather three fresh sprigs from the kitchen and village.”',
      ),
      steps: [
        {
          room: 'food', x: 180, y: 220,
          label: t('Lá bạc hà bên bếp', 'Kitchen Mint Sprig'),
          text: t(
            'Trong chậu đất nhỏ cạnh nhà bếp, nhánh bạc hà xanh mướt tỏa hương the mát rất dễ chịu.',
            'In a small clay pot inside the kitchen, crisp mint leaves offer a gentle cool scent.',
          ),
        },
        {
          room: 'village', x: 485, y: 158,
          label: t('Cúc la mã bờ đông', 'East Chamomile'),
          text: t(
            'Dưới nắng dịu phía đông làng, khóm cúc trắng vàng đung đưa như lời nhắc thở chậm lại một nhịp.',
            'Under soft eastern light, chamomile blossoms sway like a quiet reminder to breathe slow.',
          ),
        },
        {
          room: 'village', x: 410, y: 182,
          label: t('Lá tía tô vườn giữa', 'Central Perilla Leaf'),
          text: t(
            'Gần gốc Cây Sinh Mệnh có nhánh lá tím tươi, đủ vị cho ấm trà an thần tối nay của Lyra.',
            'Near the Life Tree grows a fresh purple sprig, rounding out Lyra’s evening tea.',
          ),
        },
      ],
      turnIn: t(
        '“Tuyệt vời! Ta pha riêng cho cháu một bình hồi phục mới — mang theo khi ra cổng bắc nhé.”',
        '“Wonderful! I brewed a fresh tonic for you — carry it safely beyond the north gate.”',
      ),
      done: t('Hương trà thảo mộc dịu nhẹ tỏa ra từ bàn của Lyra.', 'Soft herbal tea drifts from Lyra’s desk.'),
    },
    milo_riddles: {
      id: 'milo_riddles',
      title: t('Ba câu đố của Milo', 'Milo’s Three Riddles'),
      giver: 'Milo',
      reward: t('+30 XP · +45 ◉', '+30 XP · +45 ◉'),
      intro: t(
        '“Cháu giỏi tìm đồ thế này, thử giải ba mẩu đố vui ta giấu ở tiệm, thư viện và chợ ven sông nhé! Thắng là có thưởng lớn!”',
        '“Sharp eyes! Solve three cheerful riddles I tucked inside my shop, the library, and the market!”',
      ),
      steps: [
        {
          room: 'shop', x: 205, y: 220,
          label: t('Mảnh đố #1 · Tiệm Milo', 'Riddle #1 · Shop'),
          text: t(
            '“Thứ gì càng chia cho người khác thì càng sáng thêm?” — Một mảnh giấy vàng kẹp ngay dưới quầy gỗ ghi: “Ngọn đèn!”',
            '“What grows brighter the more you share it?” — A golden slip beneath the counter reads: “A lantern!”',
          ),
        },
        {
          room: 'library', x: 205, y: 220,
          label: t('Mảnh đố #2 · Thư viện', 'Riddle #2 · Library'),
          text: t(
            '“Có trăm trang mà không có bước chân, vẫn dẫn ta đi khắp thung lũng?” — Trang dấu sách trả lời: “Cuốn nhật ký!”',
            '“Has a hundred pages yet no feet, and still carries you across the valley?” — “A journal!”',
          ),
        },
        {
          room: 'market', x: 380, y: 200,
          label: t('Mảnh đố #3 · Chợ ven sông', 'Riddle #3 · Market'),
          text: t(
            '“Bẻ đôi vẫn ngọt, chia nhau vẫn ấm?” — Dòng chữ cuối cạnh sạp quả: “Một trái cam chín sáng sớm!”',
            '“Sweeter when split, warmer when shared?” — Scrawled by the fruit stall: “A sunrise orange!”',
          ),
        },
      ],
      turnIn: t(
        '“Haha chuẩn không cần chỉnh! Cầm lấy túi xu thưởng này nhé, khách ruột số một!”',
        '“Spot on every time! Here’s your reward purse, favorite customer!”',
      ),
      done: t('Milo treo cả ba tờ đố lên tường như chiến lợi phẩm.', 'Milo pinned all three riddles behind the counter.'),
    },
  };
}

export function dailyRumorCatalog(t) {
  const reward = t('+25 XP · +15 ◉ · +2 gỗ', '+25 XP · +15 ◉ · +2 wood');
  return {
    relight_lamps: {
      id: 'relight_lamps',
      title: t('Thắp lại đèn ngã tư', 'Relight the Crossroads'),
      giver: 'Auren',
      reward,
      intro: t(
        'Gió đêm qua làm tắt hai cột đèn dọc lối chính. Kiểm tra cả hai rồi báo lại bác Auren nhé.',
        'Last night’s wind dimmed two lamps along the main path. Relight both and let Auren know.',
      ),
      steps: [
        {
          room: 'village', x: 200, y: 168,
          label: t('Cột đèn phía tây', 'West Lamp Post'),
          text: t('Chạm ngọn lửa ấm vào bấc đèn. Ánh vàng bừng lên xua tan sương sớm.', 'A touch of warmth wakes the wick. Golden light pushes back the mist.'),
        },
        {
          room: 'village', x: 430, y: 168,
          label: t('Cột đèn phía đông', 'East Lamp Post'),
          text: t('Cột đèn thứ hai đã sáng rõ, soi thẳng xuống quảng trường giữa làng.', 'The second lamp glows bright, warming the village square.'),
        },
      ],
      turnIn: t('“Con đường sáng lại rồi! Cháu nhận chút quà cảm ơn của làng nhé.”', '“The path shines once more! Take a small thank-you from the village.”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
    stray_kitten: {
      id: 'stray_kitten',
      title: t('Dấu chân mèo con', 'Kitten Pawprints'),
      giver: 'Hana',
      reward,
      intro: t(
        'Người làng thấy chú mèo nhỏ lẩn quanh sân trước rồi chạy về hướng nhà bạn. Lần dấu giúp cô Hana nhé.',
        'Villagers spotted a tiny kitten darting across the square toward your house. Follow its trail for Hana.',
      ),
      steps: [
        {
          room: 'village', x: 270, y: 205,
          label: t('Dấu chân trên đất', 'Tiny Pawprints'),
          text: t('Vài dấu chân nhỏ xíu còn mới tinh hướng thẳng về bậc cửa nhà.', 'Fresh little pawprints curve straight toward your doorstep.'),
        },
        {
          room: 'home', x: 240, y: 220,
          label: t('Góc ấm trong nhà', 'Warm Corner Inside'),
          text: t('Một mẩu bánh mì rắc vụn nằm cạnh thảm — chú mèo vẫn an toàn và no bụng!', 'A sprinkle of crumbs sits by the rug — the kitten is safe and well fed!'),
        },
      ],
      turnIn: t('“May quá, nghe cháu báo yên là cô thở phào rồi. Cầm quà nhé!”', '“What a relief! Thank you for checking in on the little wanderer.”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
    river_basket: {
      id: 'river_basket',
      title: t('Giỏ quả trôi bến', 'Drifting Fruit Basket'),
      giver: 'Hana',
      reward,
      intro: t(
        'Có một giỏ quả tươi tuột dây ngoài chợ ven sông. Nhặt về rồi mang qua nhà bếp cho cô Hana nhé.',
        'A basket of sunrise fruit slipped loose at the market. Bring it to Hana’s kitchen.',
      ),
      steps: [
        {
          room: 'market', x: 190, y: 200,
          label: t('Giỏ mây bên bến', 'Woven Basket'),
          text: t('Giỏ mây mắc gọn vào cọc gỗ ven bờ, táo cam bên trong vẫn nguyên vẹn.', 'The basket caught neatly on a timber post, fruit still bright and intact.'),
        },
        {
          room: 'food', x: 240, y: 215,
          label: t('Kệ để đồ nhà bếp', 'Kitchen Counter'),
          text: t('Đặt giỏ quả ngay ngắn cạnh thớt gỗ. Không gian thơm mùi cam chín.', 'You set the basket beside the board, filling the room with sweet citrus.'),
        },
      ],
      turnIn: t('“Cảm ơn cháu giữ kỹ thế này! Cô gửi ít gỗ nhóm bếp và xu công nhé.”', '“Thank you for keeping them fresh! Here’s some firewood and coins.”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
    gate_check: {
      id: 'gate_check',
      title: t('Kiểm tra chốt cổng bắc', 'North Gate Check'),
      giver: 'Kael',
      reward,
      intro: t(
        'Sáng nay nghe tiếng gió rít ở cổng bắc. Ghé xem bản lề cổng rồi ghi sổ tại Hội quán cho Kael nhé.',
        'Strong gusts rattled the north gate this morning. Check the latch and report to Kael at the guild.',
      ),
      steps: [
        {
          room: 'village', x: 320, y: 130,
          label: t('Chốt gỗ cổng bắc', 'Gate Latch'),
          text: t('Bản lề hơi lỏng một chút; gài lại thanh gỗ ngang là chắc nịch ngay.', 'The timber bar slipped slightly; resetting it leaves the gate rock solid.'),
        },
        {
          room: 'guild', x: 240, y: 215,
          label: t('Sổ trực Hội quán', 'Guild Ledger'),
          text: t('Ghi một dòng ngắn vào sổ trực: “Cổng bắc đã gia cố an toàn.”', 'You note in the ledger: “North gate latched and steady.”'),
        },
      ],
      turnIn: t('“Nhanh nhẹn lắm! Cả đội đều yên tâm hơn khi có cháu để mắt.”', '“Quick work! The whole squad rests easier with you on lookout.”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
    clinic_flowers: {
      id: 'clinic_flowers',
      title: t('Hoa sớm trước trạm', 'Morning Clinic Flowers'),
      giver: 'Lyra',
      reward,
      intro: t(
        'Ngoài bờ rào đông nở thêm khóm hoa dịu mắt. Hái một bó nhỏ đem cắm trong Trạm chăm sóc nhé.',
        'Fresh blooms opened along the east fence. Pick a small bundle for the clinic.',
      ),
      steps: [
        {
          room: 'village', x: 480, y: 160,
          label: t('Khóm hoa sương sớm', 'Dewy Flower Patch'),
          text: t('Những cánh hoa màu xanh ngọc còn đọng giọt sương tròn xoe.', 'Soft teal petals still cradle tiny beads of morning dew.'),
        },
        {
          room: 'care', x: 240, y: 215,
          label: t('Bình gốm Trạm chăm sóc', 'Clinic Vase'),
          text: t('Cắm hoa vào bình gốm trắng — căn phòng sáng bừng và dịu mắt hơn hẳn.', 'Set in the ceramic vase, the blooms brighten the whole quiet clinic.'),
        },
      ],
      turnIn: t('“Đẹp quá, ai ghé khám cũng thấy nhẹ lòng hơn đấy. Cảm ơn cháu nhé!”', '“Lovely — everyone who visits will feel a little calmer today!”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
    dry_firewood: {
      id: 'dry_firewood',
      title: t('Gom củi khô lò rèn', 'Forge Firewood'),
      giver: 'Bram',
      reward,
      intro: t(
        'Chú Bram cần ít củi khô giữ than hồng buổi chiều. Gom ở đầu đường đông rồi mang về Lò rèn nhé.',
        'Bram needs dry kindling to keep the forge warm. Gather a bundle east and drop it inside.',
      ),
      steps: [
        {
          room: 'village', x: 520, y: 180,
          label: t('Đống củi khô bờ đông', 'Dry Woodpile'),
          text: t('Chọn những thanh gỗ thông khô ráo và buộc gọn bằng dây gai.', 'You pick out dry cedar sticks and bind them neatly with twine.'),
        },
        {
          room: 'forge', x: 240, y: 215,
          label: t('Góc chất củi lò rèn', 'Forge Hearth Corner'),
          text: t('Xếp củi gọn cạnh bếp than, tránh xa tia lửa đang bay.', 'Stacked neatly beside the hearth, safely clear of stray sparks.'),
        },
      ],
      turnIn: t('“Củi khô bén lửa tốt lắm! Ta gửi lại cháu chút xu và gỗ tốt.”', '“Burns clean and bright! Here’s a share of coins and timber.”'),
      done: t('Tin đồn hôm nay đã hoàn thành.', 'Today’s rumor is complete.'),
    },
  };
}

export function relicMythos(t, playerName) {
  const name = playerName || t('Người giữ đèn', 'Keeper');
  return {
    title: t('Tứ Đại Thần Khí · Biên Niên Kỷ Không Ngủ', 'Four Ancient Relics · Chronicle of the Sleepless Era'),
    subtitle: t('Những bia đá câm lặng chờ người biết nghỉ ngơi đánh thức', 'Silent slabs awaiting a keeper who remembers how to rest'),
    prologue: t(
      `Thuở xa xưa, trước khi Làng Ánh Đèn biết đến giấc ngủ yên, cả thung lũng từng chìm trong Kỷ Nguyên Không Ngủ — thời đại người ta tin rằng chỉ cần một kẻ thức trắng gồng gánh mãi mãi thì bóng tối sẽ không dám tới gần. Mãi đến khi đất nứt, chuông vỡ, đập khóa và tro đỏ nuốt chửng niềm kiêu hãnh ấy, Bảy Bếp Lửa Cổ mới khắc lại chân tướng vào đá và gửi gắm sức mạnh vào Tứ Đại Thần Khí. Nay ${name} mang ngọn đèn ấm của mẹ bước lại đúng dấu chân xưa — không phải để lặp lại sự kiệt sức, mà để khép lại lời nguyền cũ.`,
      `Long before Lantern Village knew peaceful sleep, the valley endured the Sleepless Era — an age when folk believed one lone soul staying awake forever could hold back the dark. Only after droughts cracked the soil, bells shattered, sluices locked, and ash swallowed pride did the Seven First Hearths carve the truth into stone and entrust their resolve to the Four Ancient Relics. Now ${name} walks those same steps with Mother’s warm lantern — not to repeat their exhaustion, but to finish the quiet promise they began.`,
    ),
    tabletsIntro: t(
      'Bốn cổ vật từng biến mất khỏi chính sử, chỉ còn lưu lại trên những tấm bia đá xanh ngọc, gáy sách phủ bụi, bến lau sương lạnh và góc tro sau cổng đá Hầm Ngục. Từng tấm bia là một mảnh chân tướng của Kỷ Nguyên Không Ngủ.',
      'Four artifacts vanished from official ledgers, remembered only on jade-lit slabs, dusty library masonry, misty riverside reeds, and cold ash behind the Raid Dungeon gate. Each carving holds one shard of the Sleepless Era’s truth.',
    ),
    prophecyTitle: t('Lời Tiên Tri Bốn Nhịp Đèn', 'Prophecy of the Four Lantern Beats'),
    prophecy: t(
      '“Một kiếm chạm mạch đất cho mùa khô biết khóc.\nMột trượng gom kính vỡ cho tiếng chuông biết ngừng.\nMột cung mở khóa đập cho dòng sông biết chảy.\nMột đao gọi bình minh cho bảy bếp lửa cùng chia ca đêm.”',
      '“One edge wakes the earth-pulse till dry seasons weep.\nOne staff binds the sky-glass till frantic bells hush.\nOne bow parts the sluice-lock till frozen tides run.\nOne blade calls the first dawn till seven hearths share the watch.”',
    ),
    convergenceTitle: t('Khi Tứ Đại Thần Khí Cộng Hưởng', 'When the Four Ancient Relics Converge'),
    convergenceText: t(
      `Khi ${name} thức tỉnh cả bốn cổ vật, Tứ Đại Thần Khí không hợp thành vũ khí chinh phạt — chúng nối liền thành lời hứa mà mẹ và Người Giữ Đèn Đầu Tiên luôn mơ tới: ánh sáng bền vững nhất là ánh sáng biết luân phiên tỏa ấm và nghỉ ngơi.`,
      `When ${name} awakens all four artifacts, the Four Ancient Relics do not unite into a weapon of conquest — they complete the promise Mother and the First Keeper always dreamed of: the truest light knows how to take turns shining and resting.`,
    ),
  };
}

export function secretCatalog(t) {
  return {
    sec_root: {
      id: 'sec_root',
      weaponId: 'heartwood_blade',
      roman: 'I',
      title: t('Mạch rễ cổ dưới tán cây', 'Ancient Root Sign'),
      epithet: t('Thần Khí I · Địa Mạch', 'Ancient Relic I · Earth-Pulse'),
      era: t('Kỷ Hạn Ba Mùa · Kỷ Nguyên Không Ngủ', 'The Three-Year Drought · Sleepless Era'),
      maker: t('Dược sư Soren & Người Nắn Rễ', 'Herbalist Soren & the Root-Shaper'),
      spot: t('Thánh địa Rễ Cổ · Dưới gốc anh đào tây', 'Ancient Root Sanctum · Beneath the western cherry'),
      sealRiddle: t(
        '“Nơi cánh hoa hồng rơi xuống mặt giếng ngọc không đóng băng, hãy ngước về hốc đá khuất phía đông bắc dưới tán anh đào cổ — ở đó mạch đất vẫn đập chậm chờ người biết chăm từng ngày.”',
        '“Where pink petals settle above a jade spring that never freezes, lift your gaze to the high northeast recess beneath the old cherry’s roots — there the earth-pulse waits for steady hands.”',
      ),
      quote: t(
        '“Lưỡi kiếm không sinh ra để chặt đứt rễ sâu, mà để giữ nhịp thở cho đất qua mùa hạn dài.”',
        '“This edge was not shaped to sever deep roots, but to keep the soil breathing through the long drought.”',
      ),
      witness: {
        npc: 'Bram',
        line: t(
          '“Ta từng sờ qua một vết rèn cổ lạ lùng lắm — không có dấu búa sắt, mà tựa như thép mọc ra từ thớ gỗ sống. Mẹ cháu bảo Kiếm Mạch Nguồn được rèn nhẹ tay để người giữ đèn chẳng bao giờ gãy vai vì cố gồng.”',
          '“I once traced an old forging mark with no hammer dents — it looked as though star steel had grown straight out of living timber. Your mother said Heartwood Edge was balanced light so a keeper’s shoulders would never break under the watch.”',
        ),
      },
      chapters: [
        {
          id: 'origin',
          act: t('Hồi I · Khởi nguồn', 'Act I · Origin'),
          title: t('Ba Mùa Đất Nứt', 'Three Dry Seasons'),
          text: t(
            'Trong Kỷ Hạn Ba Mùa của Kỷ Nguyên Không Ngủ, mặt ruộng quanh thung lũng khô nẻ vì người xưa cứ thức thâu đêm gánh nước thay vì lắng nghe mạch ngầm. Dược sư Soren cùng Người Nắn Rễ đã mang mảnh quặng sao đầu tiên xuống gốc Cây Mẹ, để rễ cổ tự ôm lấy kim loại suốt một trăm đêm trăng, kết tinh thành Kiếm Mạch Nguồn.',
            'During the Three-Year Drought of the Sleepless Era, the valley fields cracked while fearful folk hauled buckets all night instead of listening underground. Herbalist Soren and the Root-Shaper laid the first star ore beneath the Mother Tree, letting ancient roots cradle the metal through a hundred moonlit nights until Heartwood Edge took shape.',
          ),
          unlockAt: 'found',
        },
        {
          id: 'seal',
          act: t('Hồi II · Đêm phong ấn', 'Act II · The Sealing'),
          title: t('Lời Khóc Dưới Rễ Sâu', 'Weeping Beneath the Roots'),
          text: t(
            'Khi người đời tranh nhau thanh kiếm để cưỡng ép dòng suối phun trào, Soren lặng lẽ mang nó trốn xuống hốc rễ dưới gốc anh đào tây. Ông khắc lên đá xanh dòng thề đầu tiên của Tứ Đại Thần Khí: chừng nào chưa có ai chịu dừng bước để nghe tiếng đất và tiếng khóc của muôn loài, lưỡi kiếm sẽ hóa đá trong rêu.',
            'When factions sought the blade to force the springs open by might, Soren slipped away beneath the western cherry roots. On jade stone he carved the first vow of the Four Ancient Relics: until someone paused long enough to hear the earth and the weeping beneath it, the blade would sleep as petrified wood.',
          ),
          unlockAt: 'unlocked',
        },
        {
          id: 'oath',
          act: t('Hồi III · Lời thề thức tỉnh', 'Act III · Awakening Oath'),
          title: t('Mạch Đập Đầu Tiên', 'The First Renewed Pulse'),
          text: t(
            'Những ngày bền bỉ gieo từng thói quen nhỏ đã đánh thức thớ gỗ cổ. Khi lớp rêu khô bong xuống, mùi nhựa thông non hòa cùng hơi nước xanh ngọc lan dọc sống kiếm — như lời mẹ vẫn nhắc: không cần ánh lửa bùng dữ dội, chỉ cần đều đặn mỗi ngày là suối lại chảy về ruộng.',
            'Steady days of small, gentle habits finally roused the ancient grain. As dry moss fell away, crisp cedar scent and jade mist shimmered along the edge — echoing Mother’s note: a flame never needs to roar, only stay steady each day for water to reach the fields.',
          ),
          unlockAt: 'owned',
        },
      ],
      lore: t(
        'Sâu dưới gốc anh đào phía tây Làng Ánh Đèn là một hốc rễ dẫn xuống Thánh địa ngập ánh xanh ngọc. Trên bệ đá ẩn phía đông bắc thánh địa, thanh kiếm gỗ hóa đá chưa từng gỉ sét — chỉ thức tỉnh khi nhịp sống đều đặn làm hoa nở quanh làng.',
        'Beneath Lantern Village’s western cherry tree, a hidden root hollow opens into a moss-lit sanctum. On its recessed northeast stone ledge lies a petrified heartwood blade, waiting for steady daily care to wake its bloom.',
      ),
      weaponName: t('Kiếm Mạch Nguồn', 'Heartwood Edge'),
      weaponLore: t(
        'Lưỡi kiếm đan từ rễ Cây Mẹ và tinh quặng đầu tiên, nhẹ tay nhưng bền bỉ — giữ nhịp thở vững ngay cả giữa đêm gió lớn.',
        'Woven from Mother Tree roots and early star ore. Light on the shoulder yet resilient, steadying every breath against the gale.',
      ),
      accent: '#6effb5',
      glyph: '🌿',
      stats: { atk: 12, def: 4, skl: 10, hp: 0 },
      statsLabel: '+12 ATK · +4 DEF · +10 SKL',
      costCoins: 420,
      costWood: 12,
      conditions: [
        {
          key: 'bestStreak',
          label: t('Chuỗi ngày kế hoạch cao nhất', 'Best daily plan streak'),
          target: 3,
          value: (g) => g?.player?.bestStreak || 0,
        },
        {
          key: 'blooms',
          label: t('Số hoa nở trên Cây Sinh Mệnh', 'Life Tree blooms'),
          target: 3,
          value: (g) => g?.player?.blooms || 0,
        },
      ],
    },
    sec_glass: {
      id: 'sec_glass',
      weaponId: 'stillmind_staff',
      roman: 'II',
      title: t('Khe sáng kính màu', 'Stained-Glass Whisper'),
      epithet: t('Thần Khí II · Thiên Kính', 'Ancient Relic II · Sky-Glass'),
      era: t('Kỷ Chuông Vỡ · Kỷ Nguyên Không Ngủ', 'Age of Shattered Bells · Sleepless Era'),
      maker: t('Học giả Mirei của Thánh đường Kính', 'Archivist Mirei of the Glass Sanctuary'),
      spot: t('Hốc tường đông sau kệ sách · Thư viện', 'East alcove behind the shelves · Library'),
      sealRiddle: t(
        '“Khi nắng xiên qua ô kính màu chạm vách sách cổ phía đông, một vệt tím sẽ lọt vào khe đá lặng im giữa những gáy nhật ký bị quên — hãy dừng đủ lâu để nghe khoảng trống giữa hai hồi chuông.”',
        '“Where slant light through stained glass grazes the tall eastern shelves, a violet thread slips behind forgotten spines — pause softly to hear the silence resting between two chimes.”',
      ),
      quote: t(
        '“Sóng âm ồn ã không giữ nổi tâm bình; một mảnh kính lặng đủ soi rõ cả đêm dài.”',
        '“Endless bells never keep a heart steady; one quiet shard of glass outshines the frantic dark.”',
      ),
      witness: {
        npc: 'Auren',
        line: t(
          '“Hồi ta còn trẻ và khăng khăng thức trắng gác làng, trong kho lưu trữ cũ vẫn lưu một trang chép về Trượng Tĩnh Tâm của Mirei. Mẹ cháu đọc xong chỉ mỉm cười bảo: ‘Bác nghe xem, kính màu đẹp nhất khi mình thôi sợ bóng tối.’”',
          '“When I was younger and swore I had to stay awake every night, an old folio still described Mirei’s Stillmind Staff. Your mother read it and smiled softly: ‘Listen — stained glass shines fairest once we stop fearing the dark.’”',
        ),
      },
      chapters: [
        {
          id: 'origin',
          act: t('Hồi I · Khởi nguồn', 'Act I · Origin'),
          title: t('Thời Đại Chuông Không Ngừng', 'The Bells That Never Slept'),
          text: t(
            'Trong Kỷ Chuông Vỡ, các tháp canh quanh thung lũng rung chuông báo động suốt ngày đêm để không một ai dám chợp mắt. Áp lực và tiếng vọng làm cả mái vòm Thánh đường Kính nứt tan. Học giả Mirei gom những mảnh kính tím dịu nhất còn sót lại, nung chậm cùng pha lê sương thành Trượng Tĩnh Tâm để lọc đi nỗi hoảng loạn trong từng nhịp thở.',
            'During the Age of Shattered Bells, watchtowers tolled day and night so no soul would dare close their eyes. The relentless clamor finally cracked the Glass Sanctuary’s dome. Archivist Mirei gathered the gentlest violet shards and annealed them with dawn crystal into the Stillmind Staff — meant to sift panic out of every breath.',
          ),
          unlockAt: 'found',
        },
        {
          id: 'seal',
          act: t('Hồi II · Đêm phong ấn', 'Act II · The Sealing'),
          title: t('Khoảng Lặng Sau Kệ Sách', 'Silence Behind the Stacks'),
          text: t(
            'Khi hội đồng Kỷ Nguyên Không Ngủ ra lệnh đập bỏ mọi thư viện vì cho rằng nghỉ ngơi là yếu đuối, Mirei đã chôn kín cây trượng vào khe đá sau kệ đông của nơi nay là Thư viện làng. Bà gài kèm những tờ nhật ký chép tay, để chỉ người biết đọc lại ký ức của người đi trước mới mở được niêm phong pha lê.',
            'When Sleepless Era stewards tried to shutter libraries for calling rest a virtue, Mirei sealed the staff inside the eastern masonry behind what is now Lantern Village’s stacks. Alongside it she slipped handwritten journals, ensuring only a keeper who honored past memories could break the crystal seal.',
          ),
          unlockAt: 'unlocked',
        },
        {
          id: 'oath',
          act: t('Hồi III · Lời thề thức tỉnh', 'Act III · Awakening Oath'),
          title: t('Ánh Tím Soi Sáng Lòng', 'Violet Light Within'),
          text: t(
            'Mỗi trang ký ức của mẹ được cất giữ, từng ngày bạn tự chăm sóc bản thân, đều vọng lại như tiếng chuông ấm dịu bên trong đầu trượng. Tấm kính cổ không còn vỡ vụn nữa — nó ôm lấy cả nỗi mệt lẫn niềm tin, nhắc rằng tâm trí tĩnh lại chính là khi sức mạnh trở về.',
            'Every page of Mother’s memories kept and every wellness day honored echoes like a warm, softened chime inside the crown. The old glass no longer trembles with cracks — it holds weariness and trust alike, proving clarity returns whenever the mind is allowed to settle.',
          ),
          unlockAt: 'owned',
        },
      ],
      lore: t(
        'Khi ánh sáng xiên qua ô kính màu cạnh vách đông thư viện, một vệt tím khẽ rọi vào khe đá lỏng sau giá sách cổ. Bên trong là chiếc trượng pha lê lắng đọng những giờ tập trung yên tĩnh và trang nhật ký mẹ để lại.',
        'Where light filters past the tall eastern shelves of the library, a quiet violet glint slips into a hollow in the masonry. Inside rests a crystal staff steeped in calm focus and Mother’s kept pages.',
      ),
      weaponName: t('Trượng Tĩnh Tâm', 'Stillmind Staff'),
      weaponLore: t(
        'Đầu trượng giữ lại mảnh kính thánh đường xưa, giúp tâm trí sáng tỏ và hồi phục sâu sau mỗi lần đối mặt thử thách.',
        'Its crown holds a shard of old sanctuary glass, clearing the mind and lending quiet resilience through every trial.',
      ),
      accent: '#cfa3ff',
      glyph: '✦',
      stats: { atk: 10, def: 0, skl: 18, hp: 25 },
      statsLabel: '+10 ATK · +18 SKL · +25 HP',
      costCoins: 520,
      costWood: 16,
      conditions: [
        {
          key: 'blooms',
          label: t('Số hoa nở trên Cây Sinh Mệnh', 'Life Tree blooms'),
          target: 10,
          value: (g) => g?.player?.blooms || 0,
        },
        {
          key: 'activeDays',
          label: t('Số ngày chăm sóc bản thân', 'Wellness active days'),
          target: 5,
          value: (g) => g?.player?.activeDays || 0,
        },
        {
          key: 'memories',
          label: t('Trang ký ức của mẹ đã lưu', 'Mother’s memory pages kept'),
          target: 3,
          value: (g) => g?.player?.memories?.length || 0,
        },
      ],
    },
    sec_river: {
      id: 'sec_river',
      weaponId: 'dewdrop_bow',
      roman: 'III',
      title: t('Dấu nước góc bến đông', 'Dewdrop Pier Mark'),
      epithet: t('Thần Khí III · Hải Lưu', 'Ancient Relic III · Tide-Current'),
      era: t('Kỷ Khóa Đập · Kỷ Nguyên Không Ngủ', 'Age of the Closed Sluice · Sleepless Era'),
      maker: t('Người Lái Đò Vô Danh & Bếp trưởng Bình Minh', 'The Nameless Ferryman & Dawn-Cook'),
      spot: t('Bờ lau phía đông · Chợ ven sông', 'Eastern reeds · Riverside market'),
      sealRiddle: t(
        '“Vượt qua tiếng rao xôn xao và những sọt quả chín bên bến sông, nơi rặng lau phía đông khẽ cúi mình trước làn sương không tan — chỉ đôi tay biết sẻ chia bữa ăn ấm mới đánh thức được dây cung lụa.”',
        '“Drift past the lively stalls and sunrise baskets along the quay, to where the eastern reeds bow beneath dew that never dries — only hands that nourish the whole village can draw the silk-strung arc.”',
      ),
      quote: t(
        '“Đừng giữ dòng nước lại chỉ vì sợ khát; càng trao đi bát cơm ấm, bến sông càng dồi dào.”',
        '“Fear of thirst must never hold the river; the more warm bowls you share, the fuller the tide returns.”',
      ),
      witness: {
        npc: 'Sori',
        line: t(
          '“Bà ngoại ta từng kể lúc chèo đò qua sương sớm, thi thoảng nghe tiếng dây cung bật khẽ giữa đám lau đông nghe êm như sóng vỗ mạn thuyền. Chắc Cung Bến Sương vẫn ngóng xem làng mình còn biết chia nhau từng trái cam chín hay không!”',
          '“My grandmother swore that rowing through dawn mist, she’d hear a soft bowstring twang in the eastern reeds like ripples tapping a wooden hull. I bet Dewdrop Bow still watches to see if our village keeps sharing sunrise fruit!”',
        ),
      },
      chapters: [
        {
          id: 'origin',
          act: t('Hồi I · Khởi nguồn', 'Act I · Origin'),
          title: t('Con Đò Vượt Cửa Đập Khóa', 'The Boat Beyond the Locked Sluice'),
          text: t(
            'Ở Kỷ Khóa Đập, nỗi sợ thiếu thốn khiến người ta đóng chặt cống hồ và tích trữ từng vốc lương thực riêng lẻ. Dưới màn sương dày, Người Lái Đò Vô Danh đã cùng Bếp trưởng Bình Minh uốn cành liễu ven bến, se sợi lụa phơi sương thành Cung Bến Sương — dùng nó bắn những gói hạt giống và dây phao ấm áp sang từng bờ cô lập.',
            'During the Age of the Closed Sluice, fear of scarcity drove towns to seal the lake gates and hoard every handful of grain. Through thick fog, the Nameless Ferryman and the Dawn-Cook bent supple riverside willow and spun dawn-misted silk into Dewdrop Bow — sending warm towlines and packets of seed across every stranded bank.',
          ),
          unlockAt: 'found',
        },
        {
          id: 'seal',
          act: t('Hồi II · Đêm phong ấn', 'Act II · The Sealing'),
          title: t('Giọt Sương Không Tan', 'The Unmelting Drop'),
          text: t(
            'Khi Giao Long ngủ yên giữ lấy chốt đập và mùa nước mới trở về, Người Lái Đò giấu cánh cung vào rặng lau khuất phía đông chợ ven sông. Ông chẳng cần bia đá đồ sộ — chỉ gửi lại một giọt sương lạnh và lời dặn trong bản đồ cũ của Bếp trưởng: hễ ai còn nhớ chăm từng bữa cơm cho xóm, dòng sông sẽ tự mở đường.',
            'Once the River Warden settled around the quiet sluice and waters flowed again, the Ferryman tucked the bow inside the hushed reeds east of the riverside market. He left no towering monument — only an unmelting bead of dew and the Dawn-Cook’s vow: wherever someone cares for the village’s daily table, the current will reveal the way.',
          ),
          unlockAt: 'unlocked',
        },
        {
          id: 'oath',
          act: t('Hồi III · Lời thề thức tỉnh', 'Act III · Awakening Oath'),
          title: t('Mũi Tên Hơi Ấm', 'Arrow of Morning Tide'),
          text: t(
            'Từ những trái cây được chọn cẩn thận, những món súp nóng và việc làng lặng thầm hoàn thành, sợi dây lụa trên Cung Bến Sương bỗng ngân vang như mặt sông đầu ngày. Khi kéo cung, không hề có sự gồng cứng — chỉ có độ chuẩn xác nhẹ nhàng của dòng chảy luôn nhớ đường về bờ.',
            'Through every crisp fruit sorted, every warm recipe shared, and every village errand faithfully kept, the silk cord of Dewdrop Bow hums like a dawn river. Drawn back, it asks for no strain — only the quiet certainty of a tide that always remembers its shore.',
          ),
          unlockAt: 'owned',
        },
      ],
      lore: t(
        'Vượt khỏi gian hàng Sori về mép lau phía đông bến sông, một giọt sương lạnh không tan đọng trên cánh cung gỗ liễu cong mềm. Người lái đò từng dặn: món quà của dòng sông chỉ dành cho đôi tay biết nuôi dưỡng cả xóm.',
        'Past Sori’s baskets along the hushed eastern edge of the riverside market, a cool drop of dew shimmers on a supple willow bow. The ferryman said the river rewards hands that nourish the whole village.',
      ),
      weaponName: t('Cung Bến Sương', 'Dewdrop Bow'),
      weaponLore: t(
        'Dây cung se từ sợi lụa phơi sương sáng, bắn ra mũi tên chuẩn xác mà chẳng cần kéo căng quá sức.',
        'Strung with dawn-misted silk, launching crisp arrows without straining the keeper’s arm.',
      ),
      accent: '#7af2ff',
      glyph: '💧',
      stats: { atk: 16, def: 0, skl: 12, hp: 0 },
      statsLabel: '+16 ATK · +12 SKL',
      costCoins: 480,
      costWood: 14,
      conditions: [
        {
          key: 'recipes',
          label: t('Món trái cây đã chế biến', 'Fruit recipes crafted'),
          target: 5,
          value: (g) => g?.player?.recipes?.length || 0,
        },
        {
          key: 'fruitSorted',
          label: t('Trái cây tươi đã phân loại đúng', 'Fresh fruit sorted'),
          target: 24,
          value: (g) => g?.player?.fruitSorted || 0,
        },
        {
          key: 'sideQuestsDone',
          label: t('Nhiệm vụ phụ đã hoàn thành', 'Village side quests completed'),
          target: 3,
          value: (g) => Object.values(g?.player?.sideQuests || {}).filter((v) => v >= 5).length,
        },
      ],
    },
    sec_ember: {
      id: 'sec_ember',
      weaponId: 'dawnbreaker',
      roman: 'IV',
      title: t('Tàn lửa bình minh', 'Dawn Ember Relic'),
      epithet: t('Thần Khí IV · Nhật Nguyên', 'Ancient Relic IV · First Dawn'),
      era: t('Đêm Cuối Kỷ Không Ngủ', 'Final Night of the Sleepless Era'),
      maker: t('Người Giữ Đèn Đầu Tiên & Bảy Bếp Lửa Cổ', 'The First Keeper & Seven First Hearths'),
      spot: t('Hốc tro đông nam · Hầm Ngục Hội quán', 'Southeast ember alcove · Guild Raid Dungeon'),
      sealRiddle: t(
        '“Sau cánh cổng đá canh bên hông Hội quán, đi tới góc tro nguội phía đông nam nơi màn sương không chạm tới — tia nắng cuối cùng của Đêm Không Ngủ vẫn giữ ấm chờ người đi hết bảy nhịp bình minh.”',
        '“Past the stone gate beside the Guild Hall, seek the cool ember alcove toward the southeast where no chill creeps — the last sunbeam of the Sleepless Night waits for one who walks seven steady dawns.”',
      ),
      quote: t(
        '“Bình minh không thuộc về một ngọn đuốc đơn độc, mà thuộc về bảy mái nhà biết cùng giữ lửa.”',
        '“Dawn never belonged to a solitary torch, but to seven hearths willing to share the watch.”',
      ),
      witness: {
        npc: 'Kael',
        line: t(
          '“Bản đồ tuần tra cổ của Hội quán luôn vẽ bảy tia nắng chụm lại ở rìa nam Hầm Ngục. Anh từng nghĩ đó chỉ là ký hiệu canh gác — giờ mới hiểu đó là dấu nơi Đại Đao Bình Minh chờ cả đội đồng lòng quay về.”',
          '“Our oldest Guild patrol chart marks seven rays meeting along the southern rim of the Raid Dungeon. I used to think it was just a watch sigil — now I know it points to where Dawnbreaker waits for a team that refuses to leave anyone alone.”',
        ),
      },
      chapters: [
        {
          id: 'origin',
          act: t('Hồi I · Khởi nguồn', 'Act I · Origin'),
          title: t('Đêm Cuối Và Bảy Bếp Lửa', 'The Final Night & Seven Hearths'),
          text: t(
            'Trong Đêm Cuối Kỷ Không Ngủ, ngọn lửa gốc ở Miệng Lò Đỏ cháy quá nóng vì chỉ một mình Người Giữ Đèn Đầu Tiên tự buộc cổ tay vào xích lò. Trước khi kiệt sức, người ấy triệu tập đại diện Bảy Bếp Lửa Cổ — tiền thân bảy mái nhà Làng Ánh Đèn ngày nay. Mỗi bếp góp một hòn than ấm để cùng rèn nên Đại Đao Bình Minh, chia nhẹ sức nóng ra cho cả cộng đồng.',
            'On the Final Night of the Sleepless Era, the origin flame burned too fierce because the First Keeper alone chained their wrist to the caldera. Before collapsing, they summoned the Seven First Hearths — ancestors of Lantern Village’s seven homes today. Each hearth offered one glowing coal to forge Dawnbreaker, sharing the furnace’s weight among all.',
          ),
          unlockAt: 'found',
        },
        {
          id: 'seal',
          act: t('Hồi II · Đêm phong ấn', 'Act II · The Sealing'),
          title: t('Tia Nắng Trong Tro Nguội', 'A Sunbeam in Cool Ash'),
          text: t(
            'Sau khi sương tan, Người Giữ Đèn Đầu Tiên không muốn lưỡi đại đao trở thành gánh nặng hay biểu tượng quyền lực mới. Họ phong ấn tia nắng đầu ngày vào hốc tro đông nam sâu sau cổng đá Hầm Ngục cạnh Hội quán, thề rằng chỉ người đi hết hành trình cứu mẹ bằng lòng thương chứ không phải sự giận dữ mới đánh thức nổi nó.',
            'When the fog parted, the First Keeper refused to let the greatblade become a new burden or crown. They sealed the first sunbeam inside the cool southeast ember alcove behind the Raid Dungeon gate, vowing only a keeper who walked all the way to wake Mother with warmth rather than anger could rouse it.',
          ),
          unlockAt: 'unlocked',
        },
        {
          id: 'oath',
          act: t('Hồi III · Lời thề thức tỉnh', 'Act III · Awakening Oath'),
          title: t('Lời Hứa Của Tứ Đại Thần Khí', 'Promise of the Four Relics'),
          text: t(
            'Bảy ngày kế hoạch bền bỉ, mười bốn ngày chăm sóc dịu dàng và cái kết Phần I ấm áp khi mẹ trở về bên mâm cơm nóng đã làm tro nguội bừng sáng trở lại. Đại Đao Bình Minh không chói lòa để đốt cháy ai — nó ấm như khung cửa sổ sáng đèn đợi cả gia đình về nhà lúc chiều muộn.',
            'Seven steady plan days, fourteen days of gentle self-care, and Act I’s warm return to hot rice coaxed the cool ash back to gold. Dawnbreaker does not flare to scorch — it glows like a lit cottage window waiting for everyone to come home at dusk.',
          ),
          unlockAt: 'owned',
        },
      ],
      lore: t(
        'Đi qua cổng đá Hầm Ngục bên ngoài cạnh Hội quán để vào Hầm Ngục sâu, nơi rìa đá đông nam tối ấm có một tia nắng vàng bị phong ấn trong tro nguội. Khi bạn giữ nhịp bảy ngày bền bỉ và khép lại Phần I, lưỡi đại đao sẽ bừng sáng như bình minh đầu tiên.',
        'Pass through the outdoor stone Raid Dungeon gate beside the Guild Hall into the Raid Dungeon, where a lone sunbeam sleeps within cool ash in the southeast alcove. Keep a seven-day streak and finish Act I to awaken the blade of first dawn.',
      ),
      weaponName: t('Đại Đao Bình Minh', 'Dawnbreaker'),
      weaponLore: t(
        'Rèn từ mảnh lửa gốc và lời hứa của cả bảy mái nhà Làng Ánh Đèn — lưỡi đao sáng rực để xua tan màn sương dày nhất.',
        'Forged from the origin flame and promises of all seven village homes — shining warm enough to part the deepest mist.',
      ),
      accent: '#ffd454',
      glyph: '☀',
      stats: { atk: 20, def: 8, skl: 18, hp: 35 },
      statsLabel: '+20 ATK · +8 DEF · +18 SKL · +35 HP',
      costCoins: 680,
      costWood: 20,
      conditions: [
        {
          key: 'bestStreak',
          label: t('Chuỗi ngày kế hoạch cao nhất', 'Best daily plan streak'),
          target: 7,
          value: (g) => g?.player?.bestStreak || 0,
        },
        {
          key: 'activeDays',
          label: t('Số ngày chăm sóc bản thân', 'Wellness active days'),
          target: 14,
          value: (g) => g?.player?.activeDays || 0,
        },
        {
          key: 'stage',
          label: t('Chặng Hành trình (hoàn thành Phần I)', 'Journey stage (clear Act I)'),
          target: 50,
          value: (g) => g?.player?.stage || 0,
        },
      ],
    },
  };
}

export function sanctumLore(t) {
  return {
    sanctumWell: {
      title: t('Giếng Rễ Ngọc', 'Jade Root Spring'),
      subtitle: t('Mạch nguồn Tứ Đại Thần Khí · Kỷ Nguyên Không Ngủ', 'Wellspring of the Four Ancient Relics · Sleepless Era'),
      accent: '#5ce8c9',
      glyph: '💧',
      body: t(
        'Mặt nước xanh ngọc không hề đóng băng kể từ Kỷ Nguyên Không Ngủ. Dưới gợn sóng lặng in bóng bốn vết khắc cổ tượng trưng cho Tứ Đại Thần Khí — Địa Mạch, Thiên Kính, Hải Lưu và Nhật Nguyên. Đây là nơi rễ Cây Sinh Mệnh uống sương sớm trước khi gửi hơi ấm đi khắp thung lũng.',
        'This turquoise spring has never frozen since the Sleepless Era. Beneath its calm ripples rest four carved marks honoring the Four Ancient Relics — Earth-Pulse, Sky-Glass, Tide-Current, and First Dawn. Here the Life Tree’s deep roots drink dawn water before sending warmth up to the valley.',
      ),
      hint: t(
        '“Ánh đèn bền nhất từ Kỷ Nguyên Không Ngủ chưa bao giờ cháy vội — nó biết luân phiên nghỉ ngơi.”',
        '“The truest lamp since the Sleepless Era never burned in haste — it knew how to take turns resting.”',
      ),
    },
    tabletRoot: {
      title: t('Bia Đá Rễ Cổ', 'Rootwood Tablet'),
      subtitle: t('Bia cổ khắc sự tích Tứ Đại Thần Khí', 'Ancient slab of the Four Ancient Relics'),
      accent: '#76e89e',
      glyph: '🌿',
      body: t(
        'Như một tấm bia chân tướng còn sót lại từ Kỷ Nguyên Không Ngủ, mặt đá hóa thạch ghi rõ: “Khi nỗi sợ khiến cả thung lũng quên ngủ, Bảy Bếp Lửa Cổ đã chia ánh đèn vào Tứ Đại Thần Khí. Kỷ Hạn Ba Mùa phong ấn Kiếm Mạch Nguồn nơi hốc đá phía đông bắc; Kỷ Chuông Vỡ gửi Trượng Tĩnh Tâm sau kệ kính thư viện.”',
        'Like a slab of forbidden history surviving from the Sleepless Era, the petrified stone reads: “When fear stole the valley’s sleep, the Seven First Hearths divided the lamp among the Four Ancient Relics. The Three-Year Drought sealed Heartwood Edge in the northeast recess; the Age of Shattered Bells hid Stillmind Staff behind the library’s stained-glass stacks.”',
      ),
      hint: t(
        '“Nhìn lên góc đá cao bên phải — Tứ Đại Thần Khí đầu tiên vẫn chờ bàn tay kiên nhẫn.”',
        '“Watch the high stone recess to the northeast — the first of the Four Ancient Relics still waits for patient hands.”',
      ),
    },
    tabletRiver: {
      title: t('Bia Đá Dòng Sông', 'Riverstone Tablet'),
      subtitle: t('Mảnh bia thứ hai · Kỷ Nguyên Không Ngủ', 'Second chronicle slab · Sleepless Era'),
      accent: '#7af2ff',
      glyph: '〰',
      body: t(
        'Đường khắc uốn lượn như khúc sông qua cầu đông, tiếp nối sử thi Tứ Đại Thần Khí: “Từ Kỷ Khóa Đập của Kỷ Nguyên Không Ngủ, người lái đò gửi Cung Bến Sương bên rặng lau phía đông chợ ven sông — chỉ dành cho đôi tay nuôi dưỡng cả xóm. Còn mảnh thứ tư, Đại Đao Bình Minh, vẫn ngủ giữa tro nguội của Đêm Cuối Kỷ Không Ngủ.”',
        'Waves curve across the stone like the creek under the eastern bridge, continuing the legend of the Four Ancient Relics: “Since the Closed Sluice of the Sleepless Era, the ferryman entrusted Dewdrop Bow to the eastern reeds beside the riverside market — reserved for hands that nourish the whole village. The fourth, Dawnbreaker, sleeps in cool ash from the Sleepless Era’s final night.”',
      ),
      hint: t(
        '“Người xưa phong ấn mảnh nắng ấm thứ tư sau cổng đá Hầm Ngục cạnh Hội quán.”',
        '“The ancients sealed that fourth dawn-ember past the stone Raid Dungeon gate beside the Guild Hall, waiting in cool ash.”',
      ),
    },
  };
}
