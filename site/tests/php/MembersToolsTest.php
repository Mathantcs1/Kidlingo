<?php
require_once __DIR__ . '/ReaderTestCase.php';
require_once __DIR__ . '/AppPostTypeTest.php';

/**
 * Members-only KDP tools (/tools/kdp/): who may open them, which names resolve to a file, that every packaged file carries the
 * guard line (a direct request prints nothing), and that the pretty URLs reach the route.
 */
class MembersToolsTest extends ReaderTestCase {
	private function dir(): string {
		return IDEATOAPPS_CORE_DIR . 'members/kdp/';
	}

	public function test_owner_can_view_with_or_without_the_newsletter(): void {
		wp_set_current_user( AppPostTypeTest::factory_user( 'administrator' ) );
		$this->assertTrue( ideatoapps_members_tools_can_view() );
		delete_option( 'ideatoapps_newsletter_enabled' );
		$this->assertTrue( ideatoapps_members_tools_can_view() );
	}

	public function test_visitor_and_pending_or_unsubscribed_cannot_view(): void {
		$this->assertFalse( ideatoapps_members_tools_can_view(), 'no cookie' );
		foreach ( array( 'pending', 'unsubscribed' ) as $status ) {
			$this->with_cookie( $this->subscriber( $status, "{$status}@example.com" ) );
			$this->assertFalse( ideatoapps_members_tools_can_view(), $status );
		}
		$_COOKIE['ita_reader'] = 'not-a-real-cookie';
		$this->assertFalse( ideatoapps_members_tools_can_view(), 'forged cookie' );
	}

	public function test_confirmed_subscriber_can_view_and_losing_confirmation_locks_at_once(): void {
		$sid = $this->subscriber( 'confirmed' );
		$this->with_cookie( $sid );
		$this->assertTrue( ideatoapps_members_tools_can_view() );
		update_post_meta( $sid, 'status', 'unsubscribed' );
		$this->assertFalse( ideatoapps_members_tools_can_view(), 'unsubscribing locks the tools at once' );
	}

	public function test_tools_are_closed_to_subscribers_while_the_newsletter_switch_is_off(): void {
		$this->with_cookie( $this->subscriber( 'confirmed' ) );
		delete_option( 'ideatoapps_newsletter_enabled' );
		$this->assertFalse( ideatoapps_members_tools_can_view(), 'closed, not open to everyone, before sign-up exists' );
	}

	public function test_a_filter_can_add_another_rule(): void {
		add_filter( 'ideatoapps_members_tools_can_view', '__return_true' );
		$this->assertTrue( ideatoapps_members_tools_can_view() );
		remove_filter( 'ideatoapps_members_tools_can_view', '__return_true' );
		$this->assertFalse( ideatoapps_members_tools_can_view() );
	}

	public function test_resolve_maps_real_names_and_the_hub(): void {
		$hub = ideatoapps_members_tools_resolve( '' );
		$this->assertNotNull( $hub );
		$this->assertStringEndsWith( 'index.html.php', $hub['file'] );
		$this->assertSame( 'text/html; charset=UTF-8', $hub['type'] );
		$this->assertSame( 'application/javascript; charset=UTF-8', ideatoapps_members_tools_resolve( 'cover-creator.js' )['type'] );
		$this->assertSame( 'text/css; charset=UTF-8', ideatoapps_members_tools_resolve( 'site.css' )['type'] );
		$this->assertNotNull( ideatoapps_members_tools_resolve( 'lib/pdf.worker.min.js' ) );
		$this->assertNotNull( ideatoapps_members_tools_resolve( '/royalty.html' ), 'a leading slash is ignored' );
	}

	public function test_resolve_refuses_everything_else(): void {
		$bad = array(
			'../ideatoapps-core.php', '..%2f..%2fwp-config.php', 'vendor/../../index.php', '../../../../etc/passwd', 'vendor/../index.html',
			'index.php', 'index.html.php', '.htaccess', 'nope.html', 'cover-creator.php', 'a/b/c.js', 'vendor', 'vendor/', "royalty.html\0",
			'royalty.html/', 'ROYALTY.HTML.PHP', 'cover-creator.js.bak', 'cover-creator',
		);
		foreach ( $bad as $name ) {
			$this->assertNull( ideatoapps_members_tools_resolve( $name ), $name );
		}
	}

	public function test_body_needs_the_guard_and_strips_it(): void {
		$tmp = tempnam( sys_get_temp_dir(), 'tool' );
		file_put_contents( $tmp, "no guard\nbody" );
		$this->assertNull( ideatoapps_members_tools_body( $tmp ), 'an unguarded file is never served' );
		file_put_contents( $tmp, IDEATOAPPS_MEMBER_TOOLS_GUARD . "real\nbytes" );
		$this->assertSame( "real\nbytes", ideatoapps_members_tools_body( $tmp ) );
		unlink( $tmp );
		$this->assertStringContainsString( 'Cover creator', (string) ideatoapps_members_tools_body( ideatoapps_members_tools_resolve( 'cover-creator.html' )['file'] ) );
	}

	public function test_every_packaged_file_is_guarded_and_prints_nothing_when_requested_directly(): void {
		$files = array_merge( glob( $this->dir() . '*.php' ) ?: array(), glob( $this->dir() . 'lib/*.php' ) ?: array() );
		$this->assertGreaterThan( 15, count( $files ) );
		foreach ( $files as $f ) {
			if ( 'index.php' === basename( $f ) ) {
				continue;
			}
			$this->assertStringStartsWith( IDEATOAPPS_MEMBER_TOOLS_GUARD, (string) file_get_contents( $f ), basename( $f ) );
			$out = shell_exec( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( $f ) . ' 2>&1' );
			$this->assertSame( '', trim( (string) $out ), basename( $f ) . ' printed something when run directly' );
		}
		$this->assertFileExists( $this->dir() . '.htaccess' );
	}

	public function test_pretty_urls_reach_the_route(): void {
		global $wp_rewrite;
		$wp_rewrite->set_permalink_structure( '/%postname%/' );
		ideatoapps_members_tools_rewrite();
		flush_rewrite_rules( false );
		$this->go_to( home_url( '/tools/kdp/' ) );
		$this->assertSame( 'index.html', get_query_var( IDEATOAPPS_MEMBER_TOOLS_QV ) );
		$this->go_to( home_url( '/tools/kdp/cover-creator.html' ) );
		$this->assertSame( 'cover-creator.html', get_query_var( IDEATOAPPS_MEMBER_TOOLS_QV ) );
		$this->go_to( home_url( '/tools/kdp/lib/pdf.min.js' ) );
		$this->assertSame( 'lib/pdf.min.js', get_query_var( IDEATOAPPS_MEMBER_TOOLS_QV ) );
		$this->go_to( home_url( '/' ) );
		$this->assertSame( '', get_query_var( IDEATOAPPS_MEMBER_TOOLS_QV ), 'other pages are untouched' );
	}
}
