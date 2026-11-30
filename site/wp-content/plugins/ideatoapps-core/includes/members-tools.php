<?php
/**
 * Members-only KDP tools, served at /tools/kdp/ (cover creator, PDF to image, file checker, royalty and metadata calculators).
 *
 * Who may open them: the site owner (manage_options), or a visitor whose reader cookie names a CONFIRMED newsletter subscriber while
 * the newsletter switch is on (the same rule as subscriber-only posts; unsubscribing locks them at once because every request
 * re-checks the subscriber). Anyone else gets the themed sign-up card with status 403. While the newsletter switch is off the tools
 * are closed to the public (unlike posts, which open when the switch is off): they are meant for subscribers, so they do not leak
 * before sign-up exists. The `ideatoapps_members_tools_can_view` filter lets a later feature (buyers, paid plans) add its own rule.
 *
 * The files live in members/kdp/ as `<name>.php`, each starting with a PHP guard line (like content/articles/), so a direct request for
 * them (even where .htaccess is ignored) prints nothing. This file strips the guard and sends the real bytes. Only names that match a
 * strict pattern, with an allowed extension and an existing guarded file inside that folder, are ever served.
 *
 * The tools run in the visitor's browser: a subscriber who opens them holds the code. This is a gate on who may load the tools, not copy protection.
 *
 * @package ideatoapps-core
 */

defined( 'ABSPATH' ) || exit;

define( 'IDEATOAPPS_MEMBER_TOOLS_QV', 'ita_member_tool' );
define( 'IDEATOAPPS_MEMBER_TOOLS_GUARD', "<?php defined( 'ABSPATH' ) || exit; ?>\n" );

/**
 * Folder with the guarded tool files.
 */
function ideatoapps_members_tools_dir(): string {
	return IDEATOAPPS_CORE_DIR . 'members/kdp/';
}

/**
 * Pretty URLs: /tools/kdp/ (the hub) and /tools/kdp/<file> or /tools/kdp/vendor/<file>.
 */
function ideatoapps_members_tools_rewrite(): void {
	add_rewrite_rule( '^tools/kdp/?$', 'index.php?' . IDEATOAPPS_MEMBER_TOOLS_QV . '=index.html', 'top' );
	add_rewrite_rule( '^tools/kdp/([A-Za-z0-9][A-Za-z0-9._-]*(?:/[A-Za-z0-9][A-Za-z0-9._-]*)?)$', 'index.php?' . IDEATOAPPS_MEMBER_TOOLS_QV . '=$matches[1]', 'top' );
}
add_action( 'init', 'ideatoapps_members_tools_rewrite' );

/**
 * Register the query variable.
 *
 * @param string[] $vars Query vars.
 * @return string[]
 */
function ideatoapps_members_tools_query_vars( $vars ) {
	$vars[] = IDEATOAPPS_MEMBER_TOOLS_QV;
	return $vars;
}
add_filter( 'query_vars', 'ideatoapps_members_tools_query_vars' );

/**
 * Whether this request may use the tools.
 */
function ideatoapps_members_tools_can_view(): bool {
	$ok = current_user_can( 'manage_options' ) || ( ideatoapps_newsletter_enabled() && ideatoapps_reader_current_subscriber() > 0 );
	return (bool) apply_filters( 'ideatoapps_members_tools_can_view', $ok );
}

/**
 * Map a requested name to a guarded file and its content type, or null when it is not a tool file.
 *
 * @param string $path Name below /tools/kdp/ ('' means the hub).
 * @return array{file: string, type: string}|null
 */
function ideatoapps_members_tools_resolve( string $path ): ?array {
	$path = ltrim( $path, '/' );
	if ( '' === $path ) {
		$path = 'index.html';
	}
	if ( ! preg_match( '#^[A-Za-z0-9][A-Za-z0-9._-]*(?:/[A-Za-z0-9][A-Za-z0-9._-]*)?$#', $path ) || false !== strpos( $path, '..' ) ) {
		return null;
	}
	$types = array(
		'html' => 'text/html; charset=UTF-8',
		'js'   => 'application/javascript; charset=UTF-8',
		'css'  => 'text/css; charset=UTF-8',
		'txt'  => 'text/plain; charset=UTF-8',
	);
	$ext = strtolower( pathinfo( $path, PATHINFO_EXTENSION ) );
	if ( ! isset( $types[ $ext ] ) ) {
		return null;
	}
	$base = realpath( ideatoapps_members_tools_dir() );
	$real = realpath( ideatoapps_members_tools_dir() . $path . '.php' );
	if ( false === $base || false === $real || 0 !== strpos( $real, $base . DIRECTORY_SEPARATOR ) || ! is_file( $real ) ) {
		return null;
	}
	return array( 'file' => $real, 'type' => $types[ $ext ] );
}

/**
 * The real bytes of a guarded file, or null if the guard line is missing (never serve an unguarded file).
 *
 * @param string $file Absolute path.
 */
function ideatoapps_members_tools_body( string $file ): ?string {
	$raw = file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local plugin file.
	if ( false === $raw || 0 !== strpos( $raw, IDEATOAPPS_MEMBER_TOOLS_GUARD ) ) {
		return null;
	}
	return substr( $raw, strlen( IDEATOAPPS_MEMBER_TOOLS_GUARD ) );
}

/**
 * Whether the sign-up card page is being drawn (the theme then loads the gate card styles).
 *
 * @param bool|null $set New value.
 */
function ideatoapps_members_tools_gate_active( ?bool $set = null ): bool {
	static $on = false;
	if ( null !== $set ) {
		$on = $set;
	}
	return $on;
}

/**
 * Headers for every response of this route: never cached, never indexed.
 */
function ideatoapps_members_tools_headers(): void {
	if ( headers_sent() ) {
		return;
	}
	header( 'Cache-Control: private, no-store, max-age=0' );
	header( 'Vary: Cookie' );
	header( 'X-Robots-Tag: noindex, nofollow' );
	header( 'X-Content-Type-Options: nosniff' );
}

/**
 * Themed sign-up card (403) for anyone who may not open the tools.
 */
function ideatoapps_members_tools_render_gate(): void {
	status_header( 403 );
	ideatoapps_members_tools_headers();
	ideatoapps_members_tools_gate_active( true );
	add_filter( 'ideatoapps_has_json_form', '__return_true' );
	add_filter( 'pre_get_document_title', static fn() => __( 'Free KDP tools for subscribers', 'ideatoapps-core' ) );
	add_filter( 'wp_robots', static fn( $robots ) => array_merge( (array) $robots, array( 'noindex' => true, 'nofollow' => true ) ) );
	get_header();
	get_template_part( 'parts/tools-gate' );
	get_footer();
	exit;
}

/**
 * template_redirect: serve a tool file to those who may open it, the sign-up card to everyone else.
 */
function ideatoapps_members_tools_handle(): void {
	$path = (string) get_query_var( IDEATOAPPS_MEMBER_TOOLS_QV );
	if ( '' === $path ) {
		return;
	}
	if ( ! ideatoapps_members_tools_can_view() ) {
		ideatoapps_members_tools_render_gate(); // before any lookup: a locked visitor learns nothing about which files exist.
	}
	$res  = ideatoapps_members_tools_resolve( $path );
	$body = $res ? ideatoapps_members_tools_body( $res['file'] ) : null;
	if ( null === $body ) {
		global $wp_query;
		$wp_query->set_404();
		status_header( 404 );
		nocache_headers();
		return; // the theme's 404 page.
	}
	status_header( 200 );
	ideatoapps_members_tools_headers();
	header( 'Content-Type: ' . $res['type'] );
	echo $body; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- the tool files are fixed, packaged code.
	exit;
}
add_action( 'template_redirect', 'ideatoapps_members_tools_handle', 1 );
