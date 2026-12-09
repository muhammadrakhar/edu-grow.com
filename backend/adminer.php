<?php
error_reporting(E_ALL & ~E_DEPRECATED & ~E_NOTICE & ~E_WARNING);
ini_set('display_errors', '0');

function adminer_object() {
  if (class_exists('\\Adminer\\Adminer') && !class_exists('Adminer')) {
    class_alias('\\Adminer\\Adminer', 'Adminer');
  }

  class EduGrowAdminer extends Adminer {
    function name() {
      return 'EduGrow DB';
    }
    function credentials() {
      $host = getenv('DB_HOST') ?: '127.0.0.1';
      $user = getenv('DB_USER') ?: 'root';
      $pass = getenv('DB_PASS') ?: '';
      return [$host, $user, $pass];
    }
    function database() {
      return getenv('DB_NAME') ?: 'edugrow_db';
    }
    function login($login, $password) {
      $remote = $_SERVER['REMOTE_ADDR'] ?? '';
      if (in_array($remote, ['127.0.0.1', '::1', 'localhost'], true)) {
        return true;
      }
      return !empty($password);
    }
  }
  return new EduGrowAdminer();
}

if (empty($_GET) && empty($_POST)) {
  header('Location: /adminer.php?server=127.0.0.1&username=root&db=edugrow_db');
  exit;
}

require __DIR__ . '/adminer-core.php';
