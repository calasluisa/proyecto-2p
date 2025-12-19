USE gestion_usuarios;
GO

/* Add optional media/geo columns to universidades */
IF COL_LENGTH('dbo.universidades', 'lat') IS NULL ALTER TABLE dbo.universidades ADD lat DECIMAL(9,6) NULL;
IF COL_LENGTH('dbo.universidades', 'lng') IS NULL ALTER TABLE dbo.universidades ADD lng DECIMAL(9,6) NULL;
IF COL_LENGTH('dbo.universidades', 'fotos_json') IS NULL ALTER TABLE dbo.universidades ADD fotos_json NVARCHAR(MAX) NULL;

/* Optional index on coords */
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_univ_coords' AND object_id = OBJECT_ID('dbo.universidades'))
BEGIN
    CREATE INDEX IX_univ_coords ON dbo.universidades (lat, lng);
END
GO
