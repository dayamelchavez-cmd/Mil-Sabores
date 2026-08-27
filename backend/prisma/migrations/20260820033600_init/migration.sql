BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[usuarios] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombreUsuario] NVARCHAR(1000) NOT NULL,
    [contrasenaHash] NVARCHAR(1000) NOT NULL,
    [rol] NVARCHAR(1000) NOT NULL,
    [creadoEn] DATETIME2 NOT NULL CONSTRAINT [usuarios_creadoEn_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [usuarios_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [usuarios_nombreUsuario_key] UNIQUE NONCLUSTERED ([nombreUsuario])
);

-- CreateTable
CREATE TABLE [dbo].[productos] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombre] NVARCHAR(1000) NOT NULL,
    [descripcion] NVARCHAR(1000),
    [clasificacion] NVARCHAR(1000) NOT NULL,
    [unidadVenta] NVARCHAR(1000) NOT NULL,
    [precioUnitario] DECIMAL(10,2) NOT NULL,
    [stockActual] DECIMAL(10,3) NOT NULL CONSTRAINT [productos_stockActual_df] DEFAULT 0,
    [activo] BIT NOT NULL CONSTRAINT [productos_activo_df] DEFAULT 1,
    CONSTRAINT [productos_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[clientes] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nombre] NVARCHAR(1000) NOT NULL,
    [contacto] NVARCHAR(1000),
    CONSTRAINT [clientes_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ventas] (
    [id] INT NOT NULL IDENTITY(1,1),
    [fecha] DATETIME2 NOT NULL CONSTRAINT [ventas_fecha_df] DEFAULT CURRENT_TIMESTAMP,
    [clienteId] INT NOT NULL,
    [usuarioId] INT NOT NULL,
    [total] DECIMAL(10,2) NOT NULL,
    CONSTRAINT [ventas_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[detalles_venta] (
    [id] INT NOT NULL IDENTITY(1,1),
    [ventaId] INT NOT NULL,
    [productoId] INT NOT NULL,
    [cantidad] DECIMAL(10,3) NOT NULL,
    [precioUnitario] DECIMAL(10,2) NOT NULL,
    [subtotal] DECIMAL(10,2) NOT NULL,
    CONSTRAINT [detalles_venta_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[movimientos_inventario] (
    [id] INT NOT NULL IDENTITY(1,1),
    [productoId] INT NOT NULL,
    [tipoMovimiento] NVARCHAR(1000) NOT NULL,
    [cantidad] DECIMAL(10,3) NOT NULL,
    [fecha] DATETIME2 NOT NULL CONSTRAINT [movimientos_inventario_fecha_df] DEFAULT CURRENT_TIMESTAMP,
    [usuarioId] INT NOT NULL,
    [ventaId] INT,
    CONSTRAINT [movimientos_inventario_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[ventas] ADD CONSTRAINT [ventas_clienteId_fkey] FOREIGN KEY ([clienteId]) REFERENCES [dbo].[clientes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[ventas] ADD CONSTRAINT [ventas_usuarioId_fkey] FOREIGN KEY ([usuarioId]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[detalles_venta] ADD CONSTRAINT [detalles_venta_ventaId_fkey] FOREIGN KEY ([ventaId]) REFERENCES [dbo].[ventas]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[detalles_venta] ADD CONSTRAINT [detalles_venta_productoId_fkey] FOREIGN KEY ([productoId]) REFERENCES [dbo].[productos]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[movimientos_inventario] ADD CONSTRAINT [movimientos_inventario_productoId_fkey] FOREIGN KEY ([productoId]) REFERENCES [dbo].[productos]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[movimientos_inventario] ADD CONSTRAINT [movimientos_inventario_usuarioId_fkey] FOREIGN KEY ([usuarioId]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[movimientos_inventario] ADD CONSTRAINT [movimientos_inventario_ventaId_fkey] FOREIGN KEY ([ventaId]) REFERENCES [dbo].[ventas]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
