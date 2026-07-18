CREATE DATABASE IF NOT EXISTS fiallos_documentos;
USE fiallos_documentos;

CREATE TABLE IF NOT EXISTS DOCUMENTOS_PDF (
  COD_DOCUMENTO BIGINT AUTO_INCREMENT PRIMARY KEY,
  NOM_DOCUMENTO VARCHAR(255) NOT NULL,
  NOM_ARCHIVO VARCHAR(255) NOT NULL,
  RUT_ARCHIVO VARCHAR(500) NOT NULL,
  TIP_DOCUMENTO VARCHAR(100) NULL,
  TAM_ARCHIVO BIGINT NOT NULL,
  TEX_EXTRAIDO LONGTEXT NULL,
  RES_REVISION LONGTEXT NULL,
  OBS_REVISION LONGTEXT NULL,
  REC_REVISION LONGTEXT NULL,
  MOD_IA VARCHAR(255) NULL,
  EST_DOCUMENTO VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  MEN_ERROR TEXT NULL,
  USR_ADD VARCHAR(255) NOT NULL,
  DAT_ADD DATETIME NOT NULL,
  DAT_REVISION DATETIME NULL,
  INDEX idx_estado (EST_DOCUMENTO),
  INDEX idx_fecha (DAT_ADD)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP PROCEDURE IF EXISTS sp_registrar_documento;
DELIMITER $$
CREATE PROCEDURE sp_registrar_documento(
  IN p_nom_documento VARCHAR(255),
  IN p_nom_archivo VARCHAR(255),
  IN p_rut_archivo VARCHAR(500),
  IN p_tam_archivo BIGINT,
  IN p_usr_add VARCHAR(255),
  OUT p_cod_documento BIGINT
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_nom_documento IS NULL OR p_nom_documento = '' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El nombre del documento es obligatorio';
  END IF;

  IF p_rut_archivo IS NULL OR p_rut_archivo = '' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La ruta del archivo es obligatoria';
  END IF;

  START TRANSACTION;

  INSERT INTO DOCUMENTOS_PDF (
    NOM_DOCUMENTO, NOM_ARCHIVO, RUT_ARCHIVO, TAM_ARCHIVO,
    EST_DOCUMENTO, USR_ADD, DAT_ADD
  ) VALUES (
    p_nom_documento, p_nom_archivo, p_rut_archivo, IFNULL(p_tam_archivo, 0),
    'PENDIENTE', p_usr_add, NOW()
  );

  SET p_cod_documento = LAST_INSERT_ID();

  COMMIT;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_actualizar_revision;
DELIMITER $$
CREATE PROCEDURE sp_actualizar_revision(
  IN p_cod_documento BIGINT,
  IN p_tip_documento VARCHAR(100),
  IN p_tex_extraido LONGTEXT,
  IN p_res_revision LONGTEXT,
  IN p_obs_revision LONGTEXT,
  IN p_rec_revision LONGTEXT,
  IN p_mod_ia VARCHAR(255),
  IN p_est_documento VARCHAR(30),
  IN p_men_error TEXT
)
BEGIN
  DECLARE v_existe INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  SELECT COUNT(*) INTO v_existe FROM DOCUMENTOS_PDF WHERE COD_DOCUMENTO = p_cod_documento;

  IF v_existe = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El documento no existe';
  END IF;

  START TRANSACTION;

  UPDATE DOCUMENTOS_PDF SET
    TIP_DOCUMENTO = IFNULL(p_tip_documento, TIP_DOCUMENTO),
    TEX_EXTRAIDO = IFNULL(p_tex_extraido, TEX_EXTRAIDO),
    RES_REVISION = IFNULL(p_res_revision, RES_REVISION),
    OBS_REVISION = IFNULL(p_obs_revision, OBS_REVISION),
    REC_REVISION = IFNULL(p_rec_revision, REC_REVISION),
    MOD_IA = IFNULL(p_mod_ia, MOD_IA),
    EST_DOCUMENTO = IFNULL(p_est_documento, EST_DOCUMENTO),
    MEN_ERROR = p_men_error,
    DAT_REVISION = NOW()
  WHERE COD_DOCUMENTO = p_cod_documento;

  COMMIT;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_consultar_documentos;
DELIMITER $$
CREATE PROCEDURE sp_consultar_documentos()
BEGIN
  SELECT * FROM DOCUMENTOS_PDF ORDER BY DAT_ADD DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_consultar_documento_por_codigo;
DELIMITER $$
CREATE PROCEDURE sp_consultar_documento_por_codigo(
  IN p_cod_documento BIGINT
)
BEGIN
  IF p_cod_documento IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El codigo de documento es obligatorio';
  END IF;

  SELECT * FROM DOCUMENTOS_PDF WHERE COD_DOCUMENTO = p_cod_documento;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_consultar_documentos_por_estado;
DELIMITER $$
CREATE PROCEDURE sp_consultar_documentos_por_estado(
  IN p_est_documento VARCHAR(30)
)
BEGIN
  IF p_est_documento IS NULL OR p_est_documento = '' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El estado es obligatorio';
  END IF;

  SELECT * FROM DOCUMENTOS_PDF WHERE EST_DOCUMENTO = p_est_documento ORDER BY DAT_ADD DESC;
END$$
DELIMITER ;

DROP PROCEDURE IF EXISTS sp_consultar_documentos_por_fecha;
DELIMITER $$
CREATE PROCEDURE sp_consultar_documentos_por_fecha(
  IN p_fecha_inicio DATETIME,
  IN p_fecha_fin DATETIME
)
BEGIN
  IF p_fecha_inicio IS NULL OR p_fecha_fin IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El rango de fechas es obligatorio';
  END IF;

  SELECT * FROM DOCUMENTOS_PDF
  WHERE DAT_ADD BETWEEN p_fecha_inicio AND p_fecha_fin
  ORDER BY DAT_ADD DESC;
END$$
DELIMITER ;