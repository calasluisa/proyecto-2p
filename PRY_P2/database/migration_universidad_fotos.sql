-- Universidad fotos table for better image management
-- Run this after the base schema and universidades table exist

IF NOT EXISTS (
  SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[universidad_fotos]') AND type = N'U'
)
BEGIN
  CREATE TABLE [dbo].[universidad_fotos] (
    [id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
    [universidad_id] INT NOT NULL,
    [url] NVARCHAR(500) NOT NULL,
    [titulo] NVARCHAR(200) NULL,
    [orden] INT NOT NULL CONSTRAINT DF_universidad_fotos_orden DEFAULT(0),
    [created_at] DATETIME NOT NULL CONSTRAINT DF_universidad_fotos_created DEFAULT(GETDATE())
  );

  ALTER TABLE [dbo].[universidad_fotos]
    ADD CONSTRAINT FK_universidad_fotos_universidad
    FOREIGN KEY ([universidad_id]) REFERENCES [dbo].[universidades]([id])
    ON DELETE CASCADE;

  CREATE INDEX IX_universidad_fotos_universidad
    ON [dbo].[universidad_fotos]([universidad_id], [orden]);
END
GO

-- Optional: backfill from universidades.fotos_json if present
IF COL_LENGTH('dbo.universidades','fotos_json') IS NOT NULL
BEGIN
  ;WITH U AS (
    SELECT id, fotos_json FROM dbo.universidades WHERE ISJSON(fotos_json) = 1
  )
  SELECT 1; -- placeholder for manual backfill if desired
END
GO
