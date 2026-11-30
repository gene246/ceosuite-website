const destination = new URL(document.querySelector('[data-site-entry]').href);
destination.search = location.search;
destination.hash = location.hash;
location.replace(destination);
