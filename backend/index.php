<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Membuka EduGrow DB (Adminer)…</title>
  </head>
  <body style="font-family: system-ui, sans-serif; padding: 2rem; color: #1e2d45;">
    <form id="autoLogin" method="post" action="/adminer.php">
      <input type="hidden" name="auth[driver]" value="server" />
      <input type="hidden" name="auth[server]" value="127.0.0.1" />
      <input type="hidden" name="auth[username]" value="root" />
      <input type="hidden" name="auth[password]" value="" />
      <input type="hidden" name="auth[db]" value="edugrow_db" />
      <noscript>
        <button type="submit">Buka Database EduGrow (Adminer)</button>
      </noscript>
    </form>
    <script>
      document.getElementById('autoLogin').submit();
    </script>
  </body>
</html>
