<?php
/**
 * Recebe o formulário de contato (JSON por POST) e envia por e-mail.
 *
 * Usa o envio do próprio servidor de hospedagem. O remetente precisa ser uma
 * conta de e-mail que exista no domínio do site, senão a KingHost bloqueia.
 */
const DESTINO = 'santiago@rsativos.com.br';
const REMETENTE = 'santiago@rsativos.com.br';
const LIMITE_POR_HORA = 8;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function responder($codigo, $mensagem)
{
    http_response_code($codigo);
    echo json_encode(['mensagem' => $mensagem], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, 'Envie o formulário pela página de contato.');
}

// Aceita só o formulário do próprio site
$origem = isset($_SERVER['HTTP_ORIGIN']) ? parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST) : '';
if ($origem !== parse_url('http://' . $_SERVER['HTTP_HOST'], PHP_URL_HOST)) {
    responder(403, 'Origem não autorizada.');
}

$dados = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($dados)) {
    responder(400, 'Dados inválidos.');
}

// Campo invisível: só robôs preenchem
if (!empty($dados['site'])) {
    responder(200, 'Recebido.');
}

$campos = [
    'nome' => ['Nome', 120, true],
    'empresa' => ['Empresa', 160, true],
    'cargo' => ['Cargo', 120, true],
    'telefone' => ['WhatsApp', 30, true],
    'email' => ['E-mail', 160, false],
    'necessidade' => ['Assunto', 120, true],
    'detalhe' => ['Detalhe', 120, false],
    'dia' => ['Dia sugerido', 40, false],
    'periodo' => ['Período', 20, false],
    'mensagem' => ['Mensagem', 5000, false],
];
$linhas = [];
$valores = [];
foreach ($campos as $chave => list($rotulo, $maximo, $obrigatorio)) {
    $valor = isset($dados[$chave]) && is_string($dados[$chave]) ? trim($dados[$chave]) : '';
    if ($chave !== 'mensagem') {
        $valor = trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', $valor));
    }
    if (strlen($valor) > $maximo * 2 || ($obrigatorio && $valor === '')) {
        responder(422, "Confira o campo: $rotulo.");
    }
    $valores[$chave] = $valor;
    if ($valor !== '') {
        $linhas[] = $chave === 'mensagem' ? "\n$rotulo:\n$valor" : "$rotulo: $valor";
    }
}
if ($valores['email'] !== '' && !filter_var($valores['email'], FILTER_VALIDATE_EMAIL)) {
    responder(422, 'Confira o campo: E-mail.');
}
if (!isset($dados['aceite']) || $dados['aceite'] !== 'sim') {
    responder(422, 'Falta a autorização para contato.');
}

// Poucos envios por hora de cada visitante, para o domínio não ser bloqueado por spam
$arquivo = sys_get_temp_dir() . '/rsativos-' . hash('sha256', __DIR__ . $_SERVER['REMOTE_ADDR']);
$recentes = array_filter(explode("\n", (string) @file_get_contents($arquivo)), function ($t) {
    return (int) $t > time() - 3600;
});
if (count($recentes) >= LIMITE_POR_HORA) {
    responder(429, 'Muitos envios seguidos. Tente mais tarde.');
}
$recentes[] = time();
@file_put_contents($arquivo, implode("\n", $recentes), LOCK_EX);

$linhas[] = "\nAutorizou o contato em " . gmdate('d/m/Y H:i') . ' (UTC), pelo formulário do site.';
$assunto = '=?UTF-8?B?' . base64_encode('Contato pelo site: ' . substr($valores['empresa'], 0, 60)) . '?=';
$cabecalhos = implode("\r\n", [
    'From: RS ATIVOS <' . REMETENTE . '>',
    'Reply-To: ' . ($valores['email'] !== '' ? $valores['email'] : REMETENTE),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
]);
$corpo = chunk_split(base64_encode(implode("\n", $linhas)));

if (!mail(DESTINO, $assunto, $corpo, $cabecalhos, '-f' . REMETENTE)) {
    error_log('contato.php: o servidor recusou o envio do e-mail.');
    responder(500, 'Não foi possível enviar.');
}
responder(200, 'Recebido.');
