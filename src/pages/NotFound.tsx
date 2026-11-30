import React from 'react';
import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <Container className="my-5 text-center">
      <h1 className="mb-4">Página no encontrada</h1>
      <p className="lead">La página que buscas no existe o cambió de dirección.</p>
      <Link to={'/'} className="btn btn-primary mt-3">
        Volver al inicio
      </Link>
    </Container>
  );
}

export default NotFound;
