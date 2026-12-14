<?php
/**
 * Plugin Name: Hokkaido Core
 * Description: Conteúdo, campos e API do site da Associação Hokkaido (front-end em Next.js).
 * Version: 1.0.0
 * Requires at least: 6.6
 * Requires PHP: 8.1
 * Text Domain: hokkaido
 */

defined( 'ABSPATH' ) || exit;

define( 'HOKKAIDO_DIR', plugin_dir_path( __FILE__ ) );

if ( ! defined( 'HOKKAIDO_FRONTEND_URL' ) ) {
	define( 'HOKKAIDO_FRONTEND_URL', home_url() );
}
if ( ! defined( 'HOKKAIDO_SECRET' ) ) {
	define( 'HOKKAIDO_SECRET', '' );
}

require HOKKAIDO_DIR . 'inc/post-types.php';
require HOKKAIDO_DIR . 'inc/fields.php';
require HOKKAIDO_DIR . 'inc/format.php';
require HOKKAIDO_DIR . 'inc/rest.php';
require HOKKAIDO_DIR . 'inc/contact.php';
require HOKKAIDO_DIR . 'inc/frontend.php';
require HOKKAIDO_DIR . 'inc/admin.php';

register_activation_hook(
	__FILE__,
	function () {
		hokkaido_register_post_types();
		flush_rewrite_rules();
	}
);
