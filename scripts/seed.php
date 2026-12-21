<?php
/*
 * Loads the starting content. Run once on a fresh install:
 *   cd cms && wp eval-file ../scripts/seed.php
 * It stops if the content is already there, so it never overwrites edits.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
if ( ! function_exists( 'update_field' ) || ! function_exists( 'hokkaido_content_types' ) ) {
	WP_CLI::error( 'Ative o Hokkaido Core e o ACF (ou Secure Custom Fields) primeiro.' );
}
if ( get_page_by_path( 'inicio' ) ) {
	WP_CLI::error( 'O conteúdo inicial já existe.' );
}
wp_set_current_user( (int) get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) )[0] );
require_once ABSPATH . 'wp-admin/includes/image.php';

$root = dirname( __DIR__ ) . '/content';

// Make the field groups editable in wp-admin (ACF > Grupos de campos).
foreach ( glob( HOKKAIDO_DIR . 'acf-json/group_*.json' ) as $file ) {
	$group = json_decode( file_get_contents( $file ), true );
	$db    = acf_get_field_group_post( $group['key'] );
	if ( ! $db ) {
		acf_import_field_group( $group );
	}
}

$image = function ( string $path, string $alt ) use ( $root ): int {
	$upload = wp_upload_bits( basename( $path ), null, file_get_contents( "$root/images/$path" ) );
	if ( $upload['error'] ) {
		WP_CLI::error( $upload['error'] );
	}
	$id = wp_insert_attachment(
		array(
			'post_mime_type' => wp_check_filetype( $path )['type'],
			'post_title'     => $alt,
			'post_status'    => 'inherit',
		),
		$upload['file']
	);
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $upload['file'] ) );
	update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	return $id;
};
$album = fn( string $dir, string $alt ) => array_map(
	fn( $file, $i ) => $image( "$dir/" . basename( $file ), "$alt, foto " . ( $i + 1 ) ),
	$files = glob( "$root/images/$dir/*.jpg" ),
	array_keys( $files )
);
$create = function ( string $type, string $title, string $slug, array $fields, int $order = 0, string $status = 'publish' ): int {
	$id = wp_insert_post(
		array(
			'post_type'   => $type,
			'post_title'  => $title,
			'post_name'   => $slug,
			'post_status' => $status,
			'menu_order'  => $order,
		),
		true
	);
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( $id );
	}
	$keys = array();
	foreach ( acf_get_field_groups( array( 'post_id' => $id, 'post_type' => $type ) ) as $group ) {
		foreach ( acf_get_fields( $group ) as $field ) {
			if ( $field['name'] ) {
				$keys[ $field['name'] ] = $field['key'];
			}
		}
	}
	foreach ( $fields as $name => $value ) {
		update_field( $keys[ $name ], $value, $id );
	}
	WP_CLI::log( "$type: $title" );
	return $id;
};
$link = fn( string $title, string $url ) => array(
	'title'  => $title,
	'url'    => str_starts_with( $url, 'http' ) ? $url : home_url( $url ),
	'target' => '',
);

/* ---------- Site options ---------- */
// Every text below is copied word for word from the previous website, spelling included.
$assoc    = 'Associação Hokkaido de Cultura e Assistência';
$facebook = 'https://www.facebook.com/hokkaido.br';
$insta_url  = 'https://www.instagram.com/hokkaido_br/';
$events_url = 'https://linkme.bio/hokkaidoeventos';
$options  = array(
	'nome'          => $assoc,
	'nome_curto'    => 'Associação Hokkaido',
	'endereco'      => 'Rua Joaquim Távora, 605',
	'bairro'        => 'Vila Mariana',
	'cidade'        => 'São Paulo - SP',
	'cep'           => '04015-001',
	'telefone'      => '11 - 5084-6422',
	'whatsapp'      => '+55 11 96620-0465',
	'email'         => 'hokkaido.org.sp@gmail.com',
	'redes'         => array( array( 'rede' => 'facebook', 'url' => $facebook ), array( 'rede' => 'instagram', 'url' => $insta_url ) ),
	'cor_indigo'    => '#14284B',
	'cor_vermelho'  => '#C8202F',
	'cor_neve'      => '#FFFFFF',
	'cor_gelo'      => '#F5F6F7',
	'cor_tinta'     => '#14171C',
	'fonte_titulos' => 'gothic',
	'aviso_ativo'   => 0,
	'rodape_link'   => $link( 'Acesse nosso Facebook', $facebook ),
	'rodape_itens'  => array(
		array( 'rotulo' => 'Local:', 'texto' => 'Rua Joaquim Távora, 605 - São Paulo - SP', 'url' => '' ),
		array( 'rotulo' => 'E-mail:', 'texto' => 'hokkaido.org.sp@gmail.com', 'url' => 'hokkaido.org.sp@gmail.com' ),
		array( 'rotulo' => 'Facebook:', 'texto' => 'facebook.com/hokkaido.br', 'url' => $facebook ),
		array( 'rotulo' => 'Instagram:', 'texto' => '@hokkaido_br', 'url' => $insta_url ),
		array( 'rotulo' => 'Eventos:', 'texto' => 'linkme.bio/hokkaidoeventos', 'url' => $events_url ),
		array( 'rotulo' => 'Telefone:', 'texto' => '5084-6422', 'url' => '5084-6422' ),
	),
	'rodape_mapa'   => 1,
	'form_destino'  => 'hokkaido.org.sp@gmail.com',
	'seo_padrao'    => $assoc,
);
$site_keys = array();
foreach ( acf_get_fields( 'group_' . substr( md5( 'hokkaido:site' ), 0, 13 ) ) as $field ) {
	$site_keys[ $field['name'] ] = $field['key'];
}
foreach ( $options as $name => $value ) {
	update_field( $site_keys[ $name ], $value, 'option' );
}
update_option( 'blogname', $options['nome_curto'] );
update_option( 'blogdescription', '' );

/* ---------- Images ---------- */
$building = $image( 'geral/sede-fachada.jpg', 'Prédio de tijolos do Centro de Intercâmbio Brasil-Hokkaido' );
$city     = $image( 'geral/hakodate-noite.jpg', 'Vista aérea de uma cidade de Hokkaido à beira-mar, ao anoitecer' );
$door     = $image( 'geral/sede-noite.jpg', 'Entrada da Associação Hokkaido à noite' );
$festa    = $image( 'eventos/32-festival-hokkaido.jpg', 'Cartaz do 32º Festival de Hokkaido' );
$games    = $image( 'eventos/tarde-board-games.jpg', 'Cartaz da Tarde de Board Games' );
wp_update_post( array( 'ID' => $city, 'post_excerpt' => '日本北海道 Província de Hokkaido - Japão' ) );
wp_update_post( array( 'ID' => $door, 'post_excerpt' => 'Associação Hokkaido - Brasil' ) );

/* ---------- Events ---------- */
$id = $create( 'evento', '32º FESTIVAL DE HOKKAIDO', '32-festival-de-hokkaido', array(
	'titulo_ja'   => '第32回北海道祭り',
	'data_inicio' => '20260531',
	'hora_inicio' => '11:00:00',
	'hora_fim'    => '15:00:00',
	'local'       => $assoc . ', Rua Joaquim Távora, 605 - Vila Mariana',
	'resumo'      => "31 de maio de 2026\n2026年5月31日",
	'descricao'   => '<p><strong>ENTRADA FRANCA</strong></p><p>HORÁRIO:<br>Das 11h00 às 15h00</p><p>LOCAL:<br>Associação Hokkaido de Cultura e Assistência<br>Rua Joaquim Távora, 605 – Vila Mariana<br>(Próximo ao Metrô Ana Rosa)</p><p>E MAIS...</p><p>- Churrasco<br>- Bingo Beneficente<br>- Atrações</p><p>*Imagens meramente ilustrativas</p>',
	'destaques'   => array(
		array( 'nome' => 'Lula na brasa', 'nome_ja' => '焼きイカ' ),
		array( 'nome' => 'Vieira na brasa', 'nome_ja' => '焼きホタテ' ),
		array( 'nome' => 'Choux Cream de Melão', 'nome_ja' => 'メロンシュークリーム' ),
		array( 'nome' => 'Bowl de Porco Grelhado', 'nome_ja' => '豚丼　ぶたどん' ),
	),
) );
set_post_thumbnail( $id, $festa );
$id = $create( 'evento', 'TARDE DE BOARD GAMES', 'tarde-de-board-games-2', array(
	'data_inicio' => '20260421',
	'hora_inicio' => '13:30:00',
	'hora_fim'    => '17:30:00',
	'local'       => $assoc . ', Rua Joaquim Távora, 605 - Vila Mariana',
	'resumo'      => "21 DE ABRIL\n13H30 ÀS 17H30",
	'descricao'   => '<p>E VEM AÍ A 2ª EDIÇÃO DA NOSSA TARDE DE BOARD GAMES</p><p>TRAGA OS SEUS JOGOS FAVORITOS<br>TEREMOS COMES E BEBES</p><p>TAXA: <strong>25 REAIS</strong><br>(PAGAMENTO ATÉ DIA 17/04)</p><p>ISENÇÃO ATÉ 9 ANOS</p><p>PIX: fabiotagini@gmail.com</p><p>ASSOCIAÇÃO HOKKAIDO DE CULTURA E ASSISTÊNCIA<br>RUA JOAQUIM TÁVORA, 605 - VILA MARIANA, SÃO PAULO, SP</p>',
) );
set_post_thumbnail( $id, $games );

/* ---------- 2026 events, from instagram.com/hokkaido_br and instagram.com/gehokkaido ---------- */
$ainu = $image( 'eventos/workshop-ainu.jpg', 'Cartaz do Workshop da Cultura Ainu' );
$id   = $create( 'evento', 'WORKSHOP DA CULTURA AINU', 'workshop-da-cultura-ainu', array(
	'data_inicio' => '20260627',
	'hora_inicio' => '14:00:00',
	'hora_fim'    => '18:00:00',
	'local'       => 'Associação Hokkaido, Rua Joaquim Távora, 605',
	'entrada'     => 'R$ 30,00',
	'resumo'      => "27 de junho (sábado)\nDas 14h às 18h",
	'descricao'   => '<p>Você conhece a cultura Ainu, povo indígena originário de Hokkaido, no norte do Japão?</p><p>A Associação Hokkaido convida todos para uma tarde especial de imersão cultural, com bate-papo, workshop artístico, dança tradicional Ainu e coffee break!</p><h2>Programação:</h2><ul><li>Bate-papo sobre a cultura Ainu</li><li>Coffee Break</li><li>Workshop de pintura de padrões Ainu em camiseta ou tecido</li><li>Dança tradicional Ainu</li></ul><p>Inscrição: R$ 30,00<br>Vagas limitadas!</p><p>Traga toda sua família e venha conhecer mais sobre essa rica cultura ancestral!</p>',
) );
set_post_thumbnail( $id, $ainu );
$fj = $image( 'eventos/27-festival-do-japao.jpg', 'Cartaz do estande da Associação Hokkaido no 27º Festival do Japão' );
$id = $create( 'evento', '27º FESTIVAL DO JAPÃO', '27-festival-do-japao', array(
	'data_inicio' => '20260710',
	'data_fim'    => '20260712',
	'local'       => 'São Paulo Expo - Rod. dos Imigrantes, 1,5 km - Vila Água Funda',
	'resumo'      => "10, 11 e 12 de Julho\nEstande 23 da gastronomia",
	'descricao'   => '<p>Quer provar a culinária de Hokkaido? Veja nosso cardápio no festival do Japão:</p><h2>Pratos:</h2><ul><li>Iká Importado (Lula) Grelhada: acompanha Gohan com Gergelim, Kimpirá Gobô e Tsukemono</li><li>Nishin Importado (Arenque) Grelhado: acompanha Gohan com Gergelim, Kimpirá Gobô e Tsukemono</li><li>Sanma Importado (Agulhão) Grelhado: acompanha Gohan com Gergelim, Kimpirá Gobô e Tsukemono</li><li>Sashimi de Picanha: acompanha molho de wasabi e kimchi</li><li>Oniguiri: Salmão / Missô / Vegetariano</li></ul><h2>Sobremesas:</h2><ul><li>Choux Cream Melão</li><li>Hokkaido Cookie</li><li>Melon Soda com Sorvete</li></ul><p>10 (sexta-feira): das 11:00 às 21:00<br>11 (sábado): das 09:00 às 21:00<br>12 (domingo): das 09:00 às 18:00</p>',
) );
set_post_thumbnail( $id, $fj );
$scout = $image( 'eventos/scout-matsuri-2026.jpg', 'Cartaz do Scout Matsuri 2026, 3ª edição' );
$id    = $create( 'evento', 'SCOUT MATSURI 2026', 'scout-matsuri-2026', array(
	'data_inicio' => '20261018',
	'hora_inicio' => '11:30:00',
	'hora_fim'    => '15:30:00',
	'local'       => 'Rua Joaquim Távora, 605 - Vila Mariana',
	'resumo'      => "18.10.2026\ndas 11:30 às 15:30",
	'descricao'   => '<p>3ª edição do Scout Matsuri, do Grupo Escoteiro Hokkaido.</p>',
	'link'        => $link( 'Grupo Escoteiro Hokkaido', '/grupos/escoteiro-hokkaido/' ),
) );
set_post_thumbnail( $id, $scout );
$tohoku = $image( 'eventos/tohoku-hokkaido-matsuri-2026.jpg', 'Cartaz do Tohoku Hokkaido Matsuri 2026, com as comidas' );
$id     = $create( 'evento', 'TOHOKU HOKKAIDO MATSURI 2026', 'tohoku-hokkaido-matsuri-2026', array(
	'titulo_ja'   => '東北北海道まつり・2026',
	'data_inicio' => '20261108',
	'hora_inicio' => '11:00:00',
	'hora_fim'    => '16:00:00',
	'local'       => 'Associação Hokkaido — R. Joaquim Távora, 605, Vila Mariana',
	'entrada'     => 'Entrada gratuita',
	'resumo'      => "08 de novembro | Domingo\n11h às 16h",
	'descricao'   => '<p>Vem aí mais uma edição do Tohoku Hokkaido Matsuri 2026, um domingo para celebrar sabores, tradições e a cultura de Tohoku e Hokkaido em uma experiência cheia de energia e diversão!</p><ul><li>Gastronomia raiz com sabores que você só encontra no matsuri</li><li>Minyo e taiko para sentir a força da música tradicional japonesa</li><li>Danças regionais, competições gastronômicas e atrações para toda a família</li></ul><p>E muito mais para você descobrir e celebrar!</p><p>Chame a família, reúna os amigos e venha viver o norte do Japão sem sair de São Paulo!</p>',
) );
set_post_thumbnail( $id, $tohoku );

/* ---------- Groups, in the order of the old menu ---------- */
$soon   = '<p>Ops! Página em construção. Desculpe o transtorno.</p>';
$groups = array(
	$create( 'grupo', 'Bailekai do Hokkaido', 'bailekai', array(
		'titulo_cartao' => 'Bailekai',
		'capa'          => $image( 'grupos/bailekai-baile.jpg', 'Casais dançando no salão da Associação Hokkaido durante o Bailekai' ),
		'capa_cor'      => '#F4F3F6',
		'descricao'     => '<p>A Associação Hokkaido promove todos os meses o seu baile. Os bailes sempre acontecem aos sábados, das 18:00 hs às 23:00 hs. As datas dos bailes serão publicadas neste site, como também no site do Bailekai: <a href="https://www.bailekai.com.br/">www.bailekai.com.br</a></p><h2>Informações e reservas:</h2><p>Marina Suenaga: <a href="https://wa.me/5511998705403">99870-5403</a> (WhatsApp)<br>Nancy Yamashita: <a href="tel:+551155232254">5523-2254</a> (após 19:00 hs)<br>Hokkaido: <a href="tel:+551150846422">5084-6422</a></p><p>Google: digite bailekai</p><p>Fan Page Curtir: Bailekai</p>',
	), 1 ),
	// Text and photos from instagram.com/gehokkaido.
	$create( 'grupo', 'Escoteiro Hokkaido', 'escoteiro-hokkaido', array(
		'resumo'    => 'Grupo Escoteiro Hokkaido',
		'capa'           => $image( 'topo/escoteiro-logo.png', 'Logo do Grupo Escoteiro Hokkaido' ),
		'capa_cor'       => '#F1F4F1',
		'capa_movimento' => 'luzes',
		'encontros' => 'Atividades aos sábados das 15h às 18h',
		'local'     => 'Rua Joaquim Távora, 605 - Vila Mariana - São Paulo / SP',
		'contatos'  => array(
			array( 'nome' => 'Instagram', 'valor' => 'https://www.instagram.com/gehokkaido/' ),
			array( 'nome' => 'Escoteiros do Brasil', 'valor' => 'https://www.escoteiros.org.br/' ),
		),
		'fotos'     => array(
			$image( 'grupos/escoteiro/01.jpg', 'Grupo Escoteiro Hokkaido reunido com a bandeira do grupo' ),
			$image( 'grupos/escoteiro/02.jpg', 'Escoteiro faz a saudação diante da bandeira do Brasil' ),
			$image( 'grupos/escoteiro/03.jpg', 'Lobinhos da Alcateia Kotick no 4º Jangalcamp 2026' ),
			$image( 'grupos/escoteiro/04.jpg', 'Espaço Escoteiro no Festival do Japão' ),
		),
		'descricao' => '<p>Desde 1982 difundindo os ideais do Movimento Escoteiro criado por Robert Baden-Powell.</p>'
			. '<p>De lobinhos a pioneiros, de chefes a famílias de apoio, cada pessoa que passou por aqui ajudou a escrever esse capítulo.</p>'
			. '<h2>Grupo Padrão Ouro</h2>'
			. '<p>Alcançamos o Grupo Padrão Ouro! Essa premiação, promovida pela Escoteiros do Brasil, reconhece o empenho e dedicação de nossa Unidade Escoteira Local.</p>'
			. '<h2>Nossos eventos</h2>'
			. '<ul><li><a href="/eventos/scout-matsuri-2026/">Scout Matsuri</a></li><li>Festival G.E. Hokkaido</li><li>Festa do Sorvete</li><li>Noite Escoteira</li><li>Acampamento de Grupo</li></ul>'
			. '<p>Em 2027, o grupo vai ao Jamboree na Polônia.</p>'
			. '<p>Sempre Alerta para Servir o Melhor Possível!</p>',
	), 2 ),
	// Hidden until there is content for them.
	$create( 'grupo', 'Hamanasu-kai', 'hamanasu-kai', array( 'descricao' => $soon ), 3, 'draft' ),
	$create( 'grupo', 'Hokkaido Karaokê Marimo', 'karaoke-marimo', array( 'descricao' => $soon ), 5, 'draft' ),
	$create( 'grupo', 'Ishin Yosakoi Soran', 'ishin', array(
		'titulo_cartao' => 'IshinYosakoi Soran',
		'capa'           => $image( 'topo/ishin-logo.png', 'Logo do grupo Ishin Yosakoi Soran' ),
		'capa_cor'       => '#EDF5FA',
		'capa_movimento' => 'bolhas',
		'descricao'     => '<h2>O que é Yosakoi Soran?</h2><p>O Yosakoi Soran pode apresentar arranjos livres, mas precisa ser baseada em uma melodia específica. A música pode ser de qualquer tipo: pop, dance, rock, samba, etc.Yosakoi significa "Yoru ni koi" (venha de noite). É uma dança tradicional da província de Kochi, muito animada e empolgante. Em 1992, um grupo de universitários ficou tão impressionado com a dança que acabou levando essa tradição para Hokkaido. Ali, eles misturaram o Yosakoi com o Soran-bushi, uma dança que simboliza os costumes dos pescadores. Todo esse trabalho rendeu frutos: hoje, o Festival de Yosakoi Soran é o principal evento de verão de Hokkaido, reunindo 330 equipes com mais de 44 mil dançarinos na capital Sapporo! Em 2003, ocorreu o 1o. Festival de Yosakoi Soran no Brasil, contando com a participação de 12 grupos.</p><h3>O Naruko</h3><p>Uma das características mais comuns da dança é o uso de um "chocalho" de madeira chamado Naruko</p><h3>Coreografia e Vestimentas</h3><p>Cada grupo elabora sua coreografia e vestimentas de forma criativa. Muitos utilizam-se dos famosos trajes japoneses, os "happis".</p><p>Site da Associação Yosakoi Soran do Brasil: www.yosakoisoran.org.br</p><h2>Sobre o grupo Ishin</h2><p>Ishin significa "um só coração". O grupo Ishin é composto, desde 2002, por jovens de diversas entidades de São Paulo, mas que incorporam este espírito tendo um objetivo comum: compartilhar a arte e a cultura japonesa por meio do Yosakoi Soran.</p><p>Para tanto o grupo preza por elementos tradicionais de Yosakoi Soran, sempre acompanhado de movimentos firmes e ritmos vibrantes. E com mais de cinqüenta apresentações, vem conseguindo sempre com muita alegria, fortalecer os laços de amizade e aproximar os jovens à cultura japonesa.</p><h3>==== Treinos 2009 ====</h3><p>Detalhes:<br>Horários:<br>Sextas - 19h às 22h (no Hokkaido)<br>Sábados - 14h às 18h (confirmar local por email)</p><p>Locais de ensaio:<br>Centro de Intercâmbio Brasil - Hokkaido:<br>R. Joaquim Távora, 605 -Vila Mariana<br>São Paulo - prox Metro Ana Rosa</p><p>BUNKYO: Sociedade Brasileira de Cultura Japonesa e de Assistência Social:<br>Rua São Joaquim, 381 - Liberdade<br>São Paulo - Prox Metro São Joaquim</p><p>Contato: <a href="mailto:grupo.ishin@gmail.com">grupo.ishin@gmail.com</a><br>ps: Antes de ir conhecer o grupo no treino, entre em contato por email. As vezes o local e horário do treino são alterados devido a apresentações.</p>',
		// Photos from instagram.com/ishin_yosakoi_soran.
		'fotos'         => array(
			$image( 'grupos/ishin/01.jpg', 'Integrante do Ishin dançando no desfile dos 130 anos de amizade entre Brasil e Japão' ),
			$image( 'grupos/ishin/02.jpg', 'Grupo Ishin no 20º Bunka Matsuri' ),
			$image( 'grupos/ishin/03.jpg', 'Integrante do Ishin dançando na celebração dos 70 anos da Aliança Brasil-Japão' ),
			$image( 'grupos/ishin/04.jpg', 'Grupo Ishin se apresentando no palco' ),
		),
		'contatos'      => array( array( 'nome' => 'Instagram', 'valor' => 'https://www.instagram.com/ishin_yosakoi_soran/' ) ),
	), 6 ),
);

/* ---------- Shimaenaga Seinen: text from instagram.com/seinen_hokkaido, photos from there and from the group's own files ---------- */
$seinen_photos = $album( 'grupos/seinenkai', 'Shimaenaga Seinen' );
update_post_meta( $seinen_photos[0], '_wp_attachment_image_alt', 'Três shimaenagas em um galho com neve' );
$seinen_events = array();
foreach ( array(
	array( '00-trilha-lagoa-azul', 'Trilha Lagoa Azul Dezembro 2026', '' ),
	array( '01-pinacoteca', 'Pinacoteca + Karaokê Outubro', '' ),
	array( '02-keiroukai', 'Keiroukai + aniversariantes de setembro', '' ),
	array( '03-karaoke-agosto', 'Karaokê + aniversariantes de agosto', '' ),
	array( '04-trilha', 'Trilha Hokkaido + Fukuoka', '16/08/2026' ),
	array( '05-otsukarekai', 'Otsukarekai HM + FJ 2026', '' ),
	array( '06-okinawa-festival', 'Okinawa Festival 2026', '' ),
	array( '07-festival-do-japao', 'Festival do Japão 2026', '' ),
	array( '08-palestra-turismo', 'Palestra Turismo em Hokkaido', '08/07/2026' ),
	array( '09-workshop-ainu', 'Workshop Ainu', '27/06/2026' ),
	array( '10-jogo-do-brasil', 'Jogo do Brasil no Hokkaido', '13/06/2026' ),
	array( '11-hokkaido-matsuri', 'Hokkaido Matsuri 2026', '' ),
) as list( $dir, $name, $date ) ) {
	$seinen_events[] = array( 'titulo' => $name, 'data' => $date, 'fotos' => $album( "grupos/seinenkai-eventos/$dir", $name ) );
}
$seinen_alts = array( 'Seinen Fukuoka e Seinen Hokkaido em Pedra Grande, Atibaia', 'Grupo na Trilha Minha Deusa', 'Subida da trilha', 'Grupo quase no topo', 'Vista do topo da Pedra Grande', 'Motiyori no topo', 'Turma no topo', 'Turma na trilha', 'Turma na Pedra Grande', 'Selfie da turma no topo', 'Vista da Pedra Grande', 'Turma no fim da trilha', 'Pedra Grande, Atibaia' );
foreach ( $seinen_events[4]['fotos'] as $i => $photo ) {
	update_post_meta( $photo, '_wp_attachment_image_alt', $seinen_alts[ $i ] );
}
$seinen_events[4]['texto'] = '<h3>Pedra Grande Atibaia</h3>'
	. '<p>No dia 16/08 o Seinen de Fukuoka e o Seinen Hokkaido fizeram juntos a Trilha Minha Deusa da Pedra Grande de Atibaia! Foram em torno de 6km (ida e volta) e 500m de desnível de altitude, levando em torno de 5h para completarmos.</p>'
	. '<p>Chegando no topo, fizemos um motiyori delicioso para repor nossas energias enquanto apreciávamos a vista.</p>'
	. '<p>Foi um dia muito divertido de integração, e já estamos ansiosos para a próxima trilha!</p>'
	. '<p>Um agradecimento especial ao Yuji, Nei, Ume, Renata e Yumi pela organização!</p>';
$seinen_board = $album( 'grupos/seinenkai-diretoria', 'Diretoria do Shimaenaga Seinen' );
foreach ( array( 'Renata', 'Yuji', 'Miho', 'Umê', 'Yumi', 'Thaís', 'Karen', 'Stella', 'Thaís Tiemi', 'Nei' ) as $i => $person ) {
	wp_update_post( array( 'ID' => $seinen_board[ $i ], 'post_title' => $person, 'post_excerpt' => $person ) );
	update_post_meta( $seinen_board[ $i ], '_wp_attachment_image_alt', $person );
}
$instagram = 'https://www.instagram.com/seinen_hokkaido/';
$seinenkai = $create( 'grupo', 'Shimaenaga Seinen', 'seinenkai', array(
	'titulo_ja' => 'ブラジル北海道協会青年部',
	'resumo'    => 'Shimaenaga • Hokkaido Seinen',
	'local'     => 'Rua Joaquim Távora, 605 - Vila Mariana - São Paulo / SP',
	'contatos'  => array( array( 'nome' => 'Instagram', 'valor' => $instagram ) ),
	'capa'           => $seinen_photos[0],
	'capa_cor'       => '#EFF8FF',
	'capa_movimento' => 'neve',
	'instagram' => '@seinen_hokkaido',
	'eventos'   => $seinen_events,
	'descricao' => '<h2>Oi, nós somos o Shimaenaga Seinen!</h2>'
		. '<p>O Seinen Hokkaido nasceu em 2026 de uma vontade bem simples: reunir jovens que têm ligação com Hokkaido e querer estar mais perto da Associação Hokkaido.</p>'
		. '<p>A Associação já teve um seinen, o Higuma, que com o tempo virou um departamento de voluntários. O Shimaenaga chegou para ocupar esse espaço de novo e garantir que a próxima geração continue fazendo parte dessa história.</p>'
		. '<p>O nome vem daquele passarinho fofo que só existe em Hokkaido, a "fada da neve".</p>'
		. '<p>Aqui o principal é estar junto. Se você quer conhecer a turma, saber mais ou fazer parte, manda uma <a href="' . $instagram . '">DM</a> pra gente.</p>'
		. '<p>はじめまして！</p>'
		. '<h2>Diretoria 2026-2027</h2>'
		. '<ul><li>Liderança: Renata (diretora) e Yuji (vice-diretor)</li><li>Pessoas/RH: Miho e Umê</li><li>Marketing: Yumi e Thaís</li><li>Projetos: Karen, Stella e Thaís Tiemi</li><li>Tesouraria: Nei</li></ul>'
		. '[gallery ids="' . implode( ',', $seinen_board ) . '" columns="5" size="medium" link="none"]',
) );
/* ---------- End of Shimaenaga Seinen ---------- */
array_unshift( $groups, $seinenkai );

/* ---------- Photo albums ---------- */
$ceremony = $album( 'solenidade', 'Centenário da Imigração Hokkaido e 80 Anos da Associação' );
$arrival  = $album( 'yukidaruma-chegada', 'Armazenamento do Yukidaruma' );
$expo     = $album( 'yukidaruma-exposicao', 'Exposição Yukidaruma' );
$albums   = array(
	$create( 'galeria', 'Centenário da Imigração Hokkaido e 80 Anos da Associação', 'centenario-e-80-anos', array(
		'titulo_cartao' => 'Centenario da Imigração e 80 anos da Associação Hokkaido',
		'fotos'         => $ceremony,
	), 1 ),
	$create( 'galeria', 'Armazenamento do Yukidaruma - Boneco de Neve da Província de Hokkaido - 2019', 'chegada-do-yukidaruma', array(
		'titulo_cartao' => 'Armazenamento Yukidaruma 2019',
		'fotos'         => $arrival,
	), 2 ),
	$create( 'galeria', 'Exposição Yukidaruma - 2019', 'exposicao-yukidaruma', array(
		'titulo_cartao' => 'Exposição Yukidaruma 2019',
		'fotos'         => $expo,
	), 3 ),
);
set_post_thumbnail( $albums[0], $ceremony[0] );
set_post_thumbnail( $albums[1], $arrival[0] );
set_post_thumbnail( $albums[2], $expo[0] );

/* ---------- Newsletter: hidden on the old site, so it starts as a draft ---------- */
$create( 'jornal', 'Geppo nº 350 - junho de 2020', 'geppo-350', array(
	'numero'  => '350',
	'mes'     => 'Junho de 2020',
	'paginas' => $album( 'jornal-350', 'Geppo nº 350' ),
), 0, 'draft' );

/* ---------- Pages ---------- */
$menu_century = 'Centenario da Imigração e 80 anos de Associação';
/* ---------- Newest posts from instagram.com/hokkaido_br, December 2026 ---------- */
$insta = array();
foreach ( array(
	array( 'mcfujiki/reel/DffSzbotrgM', 'Grupo tocando taiko no palco' ),
	array( 'fukushima.br/reel/DesoX5uO25j', 'Cartaz do Tohoku Hokkaido Matsuri 2026' ),
	array( 'hokkaido_br/p/Deo9aprx-XI', 'Cartaz do Scout Matsuri 2026, 18 de outubro' ),
	array( 'higuma_hokkaido/p/DeLKrBZheq-', 'Cartaz do Tohoku Hokkaido Matsuri 2026, com as comidas' ),
	array( 'ishin_yosakoi_soran/reel/Dcs1ejAxBs6', 'Ishin Yosakoi Soran no 20º Bunka Matsuri' ),
	array( 'hokkaido_br/p/Da1NBl4RbrS', 'Agradecimento pela visita ao 27º Festival do Japão' ),
	array( 'hokkaido_br/p/DaniyDmkWew', 'Convite para o estande no 27º Festival do Japão' ),
	array( 'kenren.oficial/reel/DamDZwyEgbk', 'Vídeo sobre Hokkaido' ),
	array( 'hokkaido_br/p/DZDu-FbEQqU', 'Cartaz do Workshop da Cultura Ainu' ),
	array( 'hokkaido_br/p/DYgBBFOjPvo', 'Convite para ser voluntário na Associação' ),
	array( 'hokkaido_br/p/DYPAoATvhxi', 'Cartaz do 32º Festival de Hokkaido' ),
	array( 'hokkaido_br/p/DXDG0rLkRZK', 'Como jogar Go' ),
	array( 'hokkaido_br/p/DXCGCuDkWV9', 'Cartaz da Tarde de Board Games' ),
	array( 'dracrisnagao/p/DP9UMmiDtCb', 'Cartaz do Tohoku Hokkaido Matsuri 2025' ),
	array( 'hokkaido_br/p/DL5-AyUszEk', 'Convite para o estande no 26º Festival do Japão' ),
	array( 'hokkaido_br/p/DLC5oO8sjN9', '117 anos de imigração japonesa no Brasil' ),
	array( 'hokkaido_br/p/DJ9jCmetqCE', 'Cartaz do 31º Festival de Hokkaido' ),
	array( 'dracrisnagao/reel/DI669P6P2eE', 'Voluntários na cozinha' ),
	array( 'hokkaido_br/p/DIZJgAEuxHF', 'Cartaz do Torneio Hokkaido de Truco' ),
	array( 'hokkaido_br/p/C-gF3i1PLPa', 'Aviso do Grupo Escoteiro Hokkaido, 8 de setembro de 2024' ),
	array( 'hokkaido_br/p/C9WHsIHtBR2', 'Estande do Hokkaido no Festival do Japão' ),
) as $i => list( $post, $alt ) ) {
	$insta[] = array( 'imagem' => $image( sprintf( 'instagram/%02d.jpg', $i + 1 ), $alt ), 'endereco' => "https://www.instagram.com/$post/" );
}
/* ---------- End of posts ---------- */

// From the volunteer post on instagram.com/hokkaido_br (May 2026).
$about = '<p>A Associação Hokkaido representa a região de Hokkaido no Brasil e conta com o apoio do governo de Hokkaido, promovendo intercâmbios culturais, visitas de autoridades japonesas e diversas atividades ao longo do ano.</p>'
	. '<p>Ser voluntário da Associação Hokkaido do Brasil é muito mais do que ajudar em eventos. É preservar tradições, compartilhar cultura, criar amizades e construir uma verdadeira comunidade entre descendentes e não descendentes apaixonados pela cultura japonesa.</p>'
	. '<p>Aqui temos Grupo de Yosakoi Soran, Karaokê e Grupo Escoteiro, com participação de pessoas de todas as idades: de 0 a 100 anos!</p>';
$home = $create( 'page', 'Home', 'inicio', array(
	'mostrar_cabecalho' => 0,
	'secoes'            => array(
		array(
			'acf_fc_layout'  => 'hero',
			'titulo'         => $assoc,
			'ja'             => '北海道協会',
			'mostrar_evento' => 1,
			'botoes'         => array( array( 'link' => $link( 'Acesse nosso Facebook', $facebook ), 'estilo' => 'contorno' ) ),
		),
		array(
			'acf_fc_layout' => 'fotos',
			'fotos'         => array( $city, $door ),
			'formato'       => 'legenda',
			'link'          => $link( 'Centenário da Imigração e 80 anos da Associação Hokkaido', '/centenario/' ),
			'fundo'         => 'neve',
		),
		array(
			'acf_fc_layout' => 'texto_imagem',
			'ja'            => 'ブラジル北海道文化福祉協会',
			'titulo'        => 'Faça parte da família Hokkaido!',
			'conteudo'      => $about,
			'imagens'       => array( $building ),
			'lado'          => 'esquerda',
			'link'          => $link( 'Grupos Hokkaido', '/grupos/' ),
			'fundo'         => 'gelo',
		),
		array( 'acf_fc_layout' => 'eventos', 'titulo' => 'Eventos', 'fundo' => 'neve', 'modo' => 'todos', 'quantidade' => 3, 'link' => $link( 'Ver todos os eventos', '/eventos/' ) ),
		array( 'acf_fc_layout' => 'grupos', 'titulo' => 'Grupos Hokkaido', 'fundo' => 'neve' ),
		array( 'acf_fc_layout' => 'instagram', 'titulo' => 'Instagram', 'perfil' => '@hokkaido_br', 'posts' => $insta, 'fundo' => 'neve' ),
	),
) );
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $home );

$events_page = $create( 'page', 'Eventos', 'eventos', array(
	'mostrar_cabecalho' => 1,
	'secoes'            => array( array( 'acf_fc_layout' => 'eventos', 'modo' => 'todos', 'fundo' => 'neve' ) ),
) );
$groups_page = $create( 'page', 'Grupos Hokkaido', 'grupos', array(
	'mostrar_cabecalho' => 1,
	'secoes'            => array( array( 'acf_fc_layout' => 'grupos', 'fundo' => 'neve' ) ),
) );
$ships   = array( array( '31º', '8', 'Tosa-Maru' ), array( '32º', '19', 'Kawachi-Maru' ), array( '33º', '1', 'Tosa-Maru' ), array( '34º', '4', 'Panamá-Maru' ), array( '35º', 'O', 'Kawachi-Maru' ), array( '36º', '14', 'Tacoma-Maru' ), array( '37º', 'O', 'Seatie-Maru' ), array( '38º', 'O', 'Chicago-Maru' ), array( '39º', '28', 'Kagawa-Maru' ), array( '40º', 'O', 'Chicago-Maru' ), array( '41º', 'O', 'Kagawa-Maru' ), array( '42º', 'O', 'México-Maru' ) );
$history = $create( 'page', 'Motivos da Imigração Japonesa, enfocando a população de Hokkaido no Brasil', 'historia', array(
	'mostrar_cabecalho' => 1,
	'secoes'            => array(
		array( 'acf_fc_layout' => 'texto', 'fundo' => 'neve', 'conteudo' => file_get_contents( "$root/texts/historia-imigracao.html" ) ),
		array(
			'acf_fc_layout' => 'tabela',
			'fundo'         => 'neve',
			'colunas'       => array( array( 'nome' => 'Levas entre 1920/1923' ), array( 'nome' => 'Número de imigrantes de Hokkaido' ), array( 'nome' => 'Navio' ) ),
			'linhas'        => array_map( fn( $s ) => array( 'c1' => $s[0], 'c2' => $s[1], 'c3' => $s[2] ), $ships ),
			'rodape'        => 'TOTAL 74',
		),
		array( 'acf_fc_layout' => 'texto', 'titulo' => 'Um breve histórico do Japão...', 'fundo' => 'neve', 'conteudo' => file_get_contents( "$root/texts/historia-japao.html" ) ),
		array( 'acf_fc_layout' => 'texto', 'titulo' => 'Bibliografia:', 'fundo' => 'neve', 'conteudo' => '<p>BATH, S. Japão : Ontem e Hoje São Paulo, ed. Ática, 1993</p><p>KUNIYOSHI, C. Imagens do Japão: Uma utopia dos viajantes São Paulo, Estação Liberdade / FAPESP , 1998</p><p>PANIKKAR, K.M. A Dominação Ocidental na Ásia : Do século XV até nossos dias Rio de Janeiro, Paz e Terra, 1977</p><p>YAMASHIRO, J. História da Cultura Japonesa São Paulo, IBRASA, 1986</p><p>Japão : Passado e Presente<br>São Paulo, Aliança Cultural Brasil-Japão, 1997.</p><p>Texto: Grupo Japoeste<br>Última Atualização ( 05 de September de 2008 )</p>' ),
	),
	'seo_titulo'        => 'História da Imigração Japonesa no Brasil',
) );
$century = $create( 'page', 'CENTENARIO DA IMIGRAÇÃO DE HOKKAIDO E 80 ANOS DE ASSOCIAÇÃO', 'centenario', array(
	'mostrar_cabecalho' => 1,
	'secoes'            => array( array( 'acf_fc_layout' => 'galerias', 'fundo' => 'neve' ) ),
	'seo_titulo'        => $menu_century,
) );
$contact = $create( 'page', 'Contato', 'contato', array(
	'mostrar_cabecalho' => 1,
	'secoes'            => array(
		array(
			'acf_fc_layout' => 'texto_imagem',
			'titulo'        => 'Endereço',
			'conteudo'      => '<p>Rua Joaquim Távora, 605<br>Vila Mariana<br>CEP: 04015-001<br>São Paulo - SP BRASIL<br>Fone: <a href="tel:+551150846422">11 - 5084-6422</a></p><p>Facebook: <a href="' . $facebook . '">facebook.com/hokkaido.br</a><br>Instagram: <a href="' . $insta_url . '">@hokkaido_br</a><br>Eventos: <a href="' . $events_url . '">linkme.bio/hokkaidoeventos</a><br>E-mail: <a href="mailto:hokkaido.org.sp@gmail.com">hokkaido.org.sp@gmail.com</a></p>',
			'imagens'       => array( $building ),
			'lado'          => 'direita',
			'fundo'         => 'neve',
		),
	),
) );

/* ---------- Page tops: real photos, and drawings for drafted groups (sources in content/art) ---------- */
$art = array();
foreach ( array(
	array( 'page', 'eventos', 'eventos-festival-do-japao.jpg', 'Equipe da Associação Hokkaido no Festival do Japão', '#FCF4E8', '' ),
	array( 'page', 'grupos', 'grupos-voluntarios.jpg', 'Voluntários da Associação Hokkaido reunidos no palco do salão', '#EDF5FB', '' ),
	array( 'page', 'historia', 'kasato-maru-1908.jpg', 'Imigrantes do Kasato Maru no Japão antes da viagem ao Brasil, 1908', '#EEF6F9', '' ),
	array( 'page', 'centenario', 'centenario-solenidade.jpg', 'Solenidade do Centenário da Imigração de Hokkaido e 80 anos da Associação', '#FBF5EE', '' ),
	array( 'page', 'contato', 'contato-sede.jpg', 'Sede da Associação Hokkaido na Rua Joaquim Távora, 605', '#EDF4FB', '' ),
	array( 'grupo', 'hamanasu-kai', 'hamanasu', 'Ramo de hamanasu, a rosa de Hokkaido', '#FDF2F5', 'petalas' ),
	array( 'grupo', 'karaoke-marimo', 'marimo', 'Marimos cantando ao microfone', '#E9F5F3', 'bolhas' ),
	array( 'evento', '32-festival-de-hokkaido', 'hokkaido-matsuri.jpg', 'Voluntários com a faixa Bem vindo ao Hokkaido Matsuri', '#FCF4E8', '' ),
	array( 'evento', 'tarde-de-board-games-2', 'encontro-sede.jpg', 'Pessoas reunidas em volta da mesa na sede da Associação Hokkaido', '#F8F3EB', '' ),
	array( 'galeria', 'centenario-e-80-anos', 'centenario-solenidade.jpg', 'Solenidade do Centenário da Imigração de Hokkaido e 80 anos da Associação', '#FBF5EE', '' ),
	array( 'galeria', 'chegada-do-yukidaruma', 'yukidaruma-chegada.jpg', 'Funcionário retirando o Yukidaruma do contêiner na chegada a São Paulo', '#EAF3FB', '' ),
	array( 'galeria', 'exposicao-yukidaruma', 'yukidaruma-exposicao.jpg', 'Autoridades de happi azul ao lado do Yukidaruma na exposição', '#EAF3FB', '' ),
) as list( $type, $slug, $drawing, $alt, $color, $movement ) ) {
	$place           = get_page_by_path( $slug, OBJECT, $type );
	$art[ $drawing ] = $art[ $drawing ] ?? $image( str_contains( $drawing, '.' ) ? "topo/$drawing" : "topo/$drawing.webp", $alt );
	if ( ! $place ) {
		WP_CLI::error( "Página não encontrada: $slug" );
	}
	update_field( 'field_5e1c0a7d3b906', $art[ $drawing ], $place->ID );
	update_field( 'field_5e1c0a7d3b907', $color, $place->ID );
	update_field( 'field_5e1c0a7d3b909', $movement, $place->ID );
}
update_sub_field( array( 'secoes', 1, 'imagem' ), $image( 'geral/sede-rua.jpg', 'Prédio de tijolos do Centro de Intercâmbio Brasil-Hokkaido' ), $home );
update_sub_field( array( 'secoes', 1, 'imagem_foco' ), 'esquerda', $home );
/* ---------- End of page tops ---------- */

/* ---------- Menus ---------- */
$add = fn( int $menu, int $object, string $title, int $parent = 0 ) => wp_update_nav_menu_item( $menu, 0, array(
	'menu-item-object-id' => $object,
	'menu-item-object'    => get_post_type( $object ),
	'menu-item-type'      => 'post_type',
	'menu-item-title'     => $title,
	'menu-item-parent-id' => $parent,
	'menu-item-status'    => 'publish',
) );
$main = wp_create_nav_menu( 'Principal' );
$add( $main, $home, 'Home' );
$parent = $add( $main, $groups_page, 'Grupos Hokkaido' );
foreach ( $groups as $group ) {
	if ( 'publish' !== get_post_status( $group ) ) {
		continue;
	}
	$short = get_field( 'titulo_cartao', $group );
	$add( $main, $group, $short ? $short : get_the_title( $group ), $parent );
}
$add( $main, $events_page, 'Eventos' );
$add( $main, $history, 'História da Imigração Japonesa no Brasil' );
$add( $main, $century, $menu_century );
$add( $main, $contact, 'Contato' );
set_theme_mod( 'nav_menu_locations', array( 'principal' => $main ) );
flush_rewrite_rules();
WP_CLI::success( 'Conteúdo inicial pronto.' );
