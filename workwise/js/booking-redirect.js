/* Keep legacy booking URLs and their preselected options working. */
const destination = new URL(document.querySelector('a[href]').href);
for (const [key, value] of new URLSearchParams(location.search)) {
  if (key !== 'type') destination.searchParams.append(key, value);
}
location.replace(destination.href);
