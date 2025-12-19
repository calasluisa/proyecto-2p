CREATE DATABASE gestion_usuarios;
GO

USE gestion_usuarios;
GO

CREATE TABLE usuarios (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nombre NVARCHAR(100) NOT NULL,
    correo NVARCHAR(100) NOT NULL UNIQUE,
    rol NVARCHAR(50) NOT NULL,
    estado NVARCHAR(20) NOT NULL
);
