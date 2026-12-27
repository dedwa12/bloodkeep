// Only in the Windows build: a way out of a full screen window.
(() => {
  const quit = parent => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Quit to Windows'; b.className = 'deskquit';
    b.onclick = () => window.close();
    parent.append(b);
  };
  quit(document.querySelector('#title'));
})();
