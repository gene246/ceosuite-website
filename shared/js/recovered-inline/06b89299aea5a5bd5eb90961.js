
    const destination = new URL('get-in-touch.html', location.href);
    destination.search = location.search;
    destination.searchParams.set('type', 'booking');
    destination.hash = 'workspace-booking';
    location.replace(destination.href);
  