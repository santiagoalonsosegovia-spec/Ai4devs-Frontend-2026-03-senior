import React, { useState } from 'react';
import { Card, Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

type Position = {
    title: string;
    manager: string;
    deadline: string;
    status: 'Abierto' | 'Contratado' | 'Cerrado' | 'Borrador';
};

const mockPositions: Position[] = [
    { title: 'Senior Backend Engineer', manager: 'John Doe', deadline: '2024-12-31', status: 'Abierto' },
    { title: 'Junior Android Engineer', manager: 'Jane Smith', deadline: '2024-11-15', status: 'Contratado' },
    { title: 'Product Manager', manager: 'Alex Jones', deadline: '2024-07-31', status: 'Borrador' }
];

const Positions: React.FC = () => {
    const navigate = useNavigate();
    const [searchTitle, setSearchTitle] = useState('');
    const [searchDate, setSearchDate] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPosition, setFilterPosition] = useState('');

    const filtered = mockPositions.filter((p) => {
        const matchTitle = searchTitle === '' || p.title.toLowerCase().includes(searchTitle.toLowerCase());
        const matchDate = searchDate === '' || p.deadline === searchDate;
        const matchStatus = filterStatus === '' || p.status === filterStatus;
        const matchPosition = filterPosition === '' || p.title === filterPosition;
        return matchTitle && matchDate && matchStatus && matchPosition;
    });

    return (
        <Container className="mt-5">
            <h2 className="text-center mb-4">Posiciones</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Form.Control
                        type="text"
                        placeholder="Buscar por título"
                        value={searchTitle}
                        onChange={(e) => setSearchTitle(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Control
                        type="date"
                        value={searchDate}
                        onChange={(e) => setSearchDate(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                        <option value="">Todos los estados</option>
                        <option value="Abierto">Abierto</option>
                        <option value="Contratado">Contratado</option>
                        <option value="Cerrado">Cerrado</option>
                        <option value="Borrador">Borrador</option>
                    </Form.Select>
                </Col>
                <Col md={3}>
                    <Form.Select value={filterPosition} onChange={(e) => setFilterPosition(e.target.value)}>
                        <option value="">Todas las posiciones</option>
                        {mockPositions.map((p) => (
                            <option key={p.title} value={p.title}>{p.title}</option>
                        ))}
                    </Form.Select>
                </Col>
            </Row>
            <Row>
                {filtered.map((position, index) => {
                    const realIndex = mockPositions.indexOf(position);
                    return (
                    <Col md={4} key={index} className="mb-4">
                        <Card className="shadow-sm">
                            <Card.Body>
                                <Card.Title>{position.title}</Card.Title>
                                <Card.Text>
                                    <strong>Manager:</strong> {position.manager}<br />
                                    <strong>Deadline:</strong> {position.deadline}
                                </Card.Text>
                                <span className={`badge ${position.status === 'Abierto' ? 'bg-warning' : position.status === 'Contratado' ? 'bg-success' : position.status === 'Borrador' ? 'bg-secondary' : 'bg-warning'} text-white`}>
                                    {position.status}
                                </span>
                                <div className="d-flex justify-content-between mt-3">
                                    <Button variant="primary" onClick={() => navigate(`/positions/${realIndex + 1}`)}>Ver proceso</Button>
                                    <Button variant="secondary">Editar</Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                    );
                })}
            </Row>
        </Container>
    );
};

export default Positions;