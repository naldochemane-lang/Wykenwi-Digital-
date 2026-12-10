export default function ErrorScreen() {
  return (
    <div id="error-screen" role="alert">
      <div aria-hidden="true" style={{ fontSize: '3rem' }}>😟</div>
      <h2>Erro ao carregar</h2>
      <p>Verifica a tua ligação à internet<br />e tenta novamente.</p>
      <button type="button" onClick={() => window.location.reload()}>🔄 Tentar novamente</button>
    </div>
  );
}
