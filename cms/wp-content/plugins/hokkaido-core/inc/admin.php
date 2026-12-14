<?php
defined( 'ABSPATH' ) || exit;

// Everything is edited through fields, so the classic screen is used for all types.
add_filter( 'use_block_editor_for_post_type', '__return_false' );
add_action( 'init', fn() => remove_post_type_support( 'page', 'editor' ) );
add_action( 'init', fn() => remove_post_type_support( 'page', 'comments' ) );

add_action(
	'admin_menu',
	function () {
		remove_menu_page( 'edit.php' );
		remove_menu_page( 'edit-comments.php' );
	}
);

add_filter(
	'manage_evento_posts_columns',
	fn( $columns ) => array_slice( $columns, 0, 2, true ) + array( 'data_evento' => 'Data do evento' ) + $columns
);
add_action(
	'manage_evento_posts_custom_column',
	function ( $column, $post_id ) {
		if ( 'data_evento' === $column ) {
			$date = get_post_meta( $post_id, 'data_inicio', true );
			echo $date ? esc_html( wp_date( 'd/m/Y', strtotime( $date . ' 12:00' ) ) ) : '-';
		}
	},
	10,
	2
);

add_action(
	'wp_dashboard_setup',
	function () {
		remove_action( 'welcome_panel', 'wp_welcome_panel' );
		foreach ( array( 'dashboard_primary', 'dashboard_quick_press', 'dashboard_activity' ) as $box ) {
			remove_meta_box( $box, 'dashboard', 'side' );
			remove_meta_box( $box, 'dashboard', 'normal' );
		}
		wp_add_dashboard_widget(
			'hokkaido_guide',
			'O que você quer fazer?',
			function () {
				$links = array(
					'post-new.php?post_type=evento'     => 'Adicionar um evento',
					'edit.php?post_type=page'           => 'Editar páginas e trocar seções de lugar',
					'edit.php?post_type=grupo'          => 'Editar grupos',
					'edit.php?post_type=galeria'        => 'Adicionar fotos',
					'nav-menus.php'                     => 'Mudar o menu',
					'admin.php?page=hokkaido-site'      => 'Mudar cores, logo, contato e rodapé',
					'edit.php?post_type=mensagem'       => 'Ler mensagens do formulário',
				);
				echo '<ul>';
				foreach ( $links as $url => $label ) {
					printf( '<li><a href="%s">%s</a></li>', esc_url( admin_url( $url ) ), esc_html( $label ) );
				}
				echo '</ul>';
			}
		);
	}
);
