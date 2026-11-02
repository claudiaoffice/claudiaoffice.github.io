/* Claudia: section transitions, scroll arrows, background try-out. */
(function($) {

	var $win = $(window), $doc = $(document), $root = $('html'), $scroller = $('html, body');

	// Background try-out (remembered between pages).
		function setBg(name) {
			$root.attr('data-bg', name);
			$('#bgpick button').removeClass('on').filter('[data-bg="' + name + '"]').addClass('on');
			try { localStorage.setItem('claudia-bg', name); } catch (e) {}
		}
		var saved = 'paper';
		try { saved = localStorage.getItem('claudia-bg') || 'paper'; } catch (e) {}
		setBg(saved);
		$('#bgpick').on('click', 'button', function() { setBg($(this).data('bg')); });

	// Reveal: content of each panel slides in as the panel comes into view.
		var $panels = $('.panel');
		$panels.each(function() {
			var i = 0;
			$(this).find('.intro > *, .inner > *, .content > *').each(function() {
				$(this).addClass('reveal').css('--i', i++);
			});
		});
		if ('IntersectionObserver' in window) {
			var io = new IntersectionObserver(function(entries) {
				entries.forEach(function(e) {
					if (e.isIntersecting) { $(e.target).find('.reveal').addClass('in'); io.unobserve(e.target); }
				});
			}, { threshold: 0.18 });
			$panels.each(function() { io.observe(this); });
		} else {
			$('.reveal').addClass('in');
		}

	// Scroll arrows (desktop; on small screens the page scrolls vertically).
	// The bubbles sit on the border between two pages: the left one on the border
	// behind the current page, the right one on the border to the next page.
		var $left = $('#arrow-left'), $right = $('#arrow-right');
		var INSET = 28; // a page rests this far from the screen edge, so its border bubble stays in view
		function horizontal() { return $win.width() > 736; }
		function geometry() {
			var lefts = $('.panel').map(function() { return Math.round($(this).offset().left); }).get();
			var stops = $.map(lefts, function(l, i) { return i === 0 ? 0 : l - INSET; });
			var x = $doc.scrollLeft(), max = Math.max(0, $doc.width() - $win.width()), c = 0;
			for (var i = 0; i < stops.length; i++) if (stops[i] <= x + 60) c = i;
			if (x >= max - 4) c = stops.length - 1;
			return { lefts: lefts, stops: stops, x: x, max: max, c: c };
		}
		function place($el, borderX) {
			var w = $el.outerWidth(), vw = $win.width();
			$el.css('left', Math.max(6, Math.min(vw - w - 6, Math.round(borderX - w / 2))) + 'px');
		}
		function update() {
			var g = geometry();
			if (!horizontal() || g.max < 40) { $left.addClass('hidden'); $right.addClass('hidden'); return; }
			var hasLeft = g.c > 0, hasRight = g.c < g.lefts.length - 1 && g.x < g.max - 4;
			$left.toggleClass('hidden', !hasLeft);
			$right.toggleClass('hidden', !hasRight);
			if (hasLeft) place($left, g.lefts[g.c] - g.x);
			if (hasRight) place($right, g.lefts[g.c + 1] - g.x);
			if (g.x > 40) $right.removeClass('nudge');
		}
		function go(dir) {
			var g = geometry(), t;
			if (dir > 0) t = g.stops[Math.min(g.c + 1, g.stops.length - 1)];
			else t = (g.x > g.stops[g.c] + 8) ? g.stops[g.c] : g.stops[Math.max(g.c - 1, 0)];
			$scroller.stop().animate({ scrollLeft: Math.max(0, Math.min(g.max, t)) }, 700);
		}
		$right.addClass('nudge').on('click', function(e) { e.preventDefault(); go(1); });
		$left.on('click', function(e) { e.preventDefault(); go(-1); });
		$win.on('scroll resize load', update);
		update();

})(jQuery);
