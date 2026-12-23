import * as migration_20261014_042502_inicial from './20261014_042502_inicial'
import * as migration_20261014_050446_permisos_etapa_1 from './20261014_050446_permisos_etapa_1'
import * as migration_20261014_050853_registro_actividad from './20261014_050853_registro_actividad'
import * as migration_20261014_051806_colecciones from './20261014_051806_colecciones'
import * as migration_20261014_160520_almacenamiento_r2 from './20261014_160520_almacenamiento_r2'
import * as migration_20261014_161825_tareas_publicidad from './20261014_161825_tareas_publicidad'
import * as migration_20261015_020800_sincronizar_access from './20261015_020800_sincronizar_access'
import * as migration_20261015_163800_cinevision_publicidad from './20261015_163800_cinevision_publicidad'
import * as migration_20261015_204916_aviso_rectangulo from './20261015_204916_aviso_rectangulo'
import * as migration_20261017_000159_compartir from './20261017_000159_compartir'
import * as migration_20261017_002804_busqueda from './20261017_002804_busqueda'
import * as migration_20261017_021031_migracion_wordpress from './20261017_021031_migracion_wordpress'
import * as migration_20261017_022820_migracion_entrevistas from './20261017_022820_migracion_entrevistas'
import * as migration_20261018_195921_cinevision_arriba from './20261018_195921_cinevision_arriba'
import * as migration_20261101_224027_rol_sin_default_en_base from './20261101_224027_rol_sin_default_en_base'
import * as migration_20261103_040908_transcripcion_entrevistas from './20261103_040908_transcripcion_entrevistas'
import * as migration_20261103_062502_tarea_transcribir from './20261103_062502_tarea_transcribir'
import * as migration_20261105_041908_publicidad_abajo from './20261105_041908_publicidad_abajo'
import * as migration_20261105_161554_entrevista_en_nota from './20261105_161554_entrevista_en_nota'
import * as migration_20261105_193024_formatos_final_nota from './20261105_193024_formatos_final_nota'
import * as migration_20261105_193519_publicidad_medio_nota from './20261105_193519_publicidad_medio_nota'
import * as migration_20261105_205736_publicidad_costado_nota from './20261105_205736_publicidad_costado_nota'
import * as migration_20261106_233941_publicidad_costado_entrevista from './20261106_233941_publicidad_costado_entrevista'
import * as migration_20261108_021634_tu_musica from './20261108_021634_tu_musica'
import * as migration_20261202_205932_pelicula_destacada_cinevision from './20261202_205932_pelicula_destacada_cinevision'
import * as migration_20261202_221812_avisos_vistos from './20261202_221812_avisos_vistos'
import * as migration_20261202_232557_anuncios_clics_hora from './20261202_232557_anuncios_clics_hora'
import * as migration_20261203_013346_funciones_borrador from './20261203_013346_funciones_borrador'
import * as migration_20261203_125052_entradas_roles from './20261203_125052_entradas_roles'
import * as migration_20261203_130219_entradas_salas from './20261203_130219_entradas_salas'
import * as migration_20261203_132132_entradas_precios from './20261203_132132_entradas_precios'
import * as migration_20261203_133800_entradas_reservas from './20261203_133800_entradas_reservas'
import * as migration_20261203_171923_entradas_ordenes from './20261203_171923_entradas_ordenes'
import * as migration_20261203_193126_entradas_emitidas from './20261203_193126_entradas_emitidas'
import * as migration_20261203_214818_cine_unico from './20261203_214818_cine_unico'
import * as migration_20261204_014625_historial_avisos from './20261204_014625_historial_avisos'
import * as migration_20261204_170436_precio_en_tipo from './20261204_170436_precio_en_tipo'
import * as migration_20261211_042457_entrevista_publicada_en from './20261211_042457_entrevista_publicada_en'
import * as migration_20261213_061500_programa_logo from './20261213_061500_programa_logo'
import * as migration_20261214_053006_publicidad_titulo_entrevista from './20261214_053006_publicidad_titulo_entrevista'
import * as migration_20261217_061000_institucional_rediseno from './20261217_061000_institucional_rediseno'
import * as migration_20261219_172000_redes_spotify from './20261219_172000_redes_spotify'
import * as migration_20261219_180000_entrevistas_plataformas from './20261219_180000_entrevistas_plataformas'
import * as migration_20261221_030000_otras_secciones from './20261221_030000_otras_secciones'
import * as migration_20261221_230140_conversacion_notas from './20261221_230140_conversacion_notas'
import * as migration_20261222_020000_titulo_entrevistas from './20261222_020000_titulo_entrevistas'
import * as migration_20261222_030000_sin_candidata from './20261222_030000_sin_candidata'
import * as migration_20261222_040000_estreno_automatico from './20261222_040000_estreno_automatico'
import * as migration_20261223_010000_etiqueta_estreno from './20261223_010000_etiqueta_estreno'
import * as migration_20261223_020000_ultima_funcion from './20261223_020000_ultima_funcion'
import * as migration_20261223_030000_sin_etiqueta_por_defecto from './20261223_030000_sin_etiqueta_por_defecto'
import * as migration_20261223_040000_destacadas_cinevision from './20261223_040000_destacadas_cinevision'
import * as migration_20261223_050000_boleteria from './20261223_050000_boleteria'

export const migrations = [
  {
    up: migration_20261014_042502_inicial.up,
    down: migration_20261014_042502_inicial.down,
    name: '20261014_042502_inicial',
  },
  {
    up: migration_20261014_050446_permisos_etapa_1.up,
    down: migration_20261014_050446_permisos_etapa_1.down,
    name: '20261014_050446_permisos_etapa_1',
  },
  {
    up: migration_20261014_050853_registro_actividad.up,
    down: migration_20261014_050853_registro_actividad.down,
    name: '20261014_050853_registro_actividad',
  },
  {
    up: migration_20261014_051806_colecciones.up,
    down: migration_20261014_051806_colecciones.down,
    name: '20261014_051806_colecciones',
  },
  {
    up: migration_20261014_160520_almacenamiento_r2.up,
    down: migration_20261014_160520_almacenamiento_r2.down,
    name: '20261014_160520_almacenamiento_r2',
  },
  {
    up: migration_20261014_161825_tareas_publicidad.up,
    down: migration_20261014_161825_tareas_publicidad.down,
    name: '20261014_161825_tareas_publicidad',
  },
  {
    up: migration_20261015_020800_sincronizar_access.up,
    down: migration_20261015_020800_sincronizar_access.down,
    name: '20261015_020800_sincronizar_access',
  },
  {
    up: migration_20261015_163800_cinevision_publicidad.up,
    down: migration_20261015_163800_cinevision_publicidad.down,
    name: '20261015_163800_cinevision_publicidad',
  },
  {
    up: migration_20261015_204916_aviso_rectangulo.up,
    down: migration_20261015_204916_aviso_rectangulo.down,
    name: '20261015_204916_aviso_rectangulo',
  },
  {
    up: migration_20261017_000159_compartir.up,
    down: migration_20261017_000159_compartir.down,
    name: '20261017_000159_compartir',
  },
  {
    up: migration_20261017_002804_busqueda.up,
    down: migration_20261017_002804_busqueda.down,
    name: '20261017_002804_busqueda',
  },
  {
    up: migration_20261017_021031_migracion_wordpress.up,
    down: migration_20261017_021031_migracion_wordpress.down,
    name: '20261017_021031_migracion_wordpress',
  },
  {
    up: migration_20261017_022820_migracion_entrevistas.up,
    down: migration_20261017_022820_migracion_entrevistas.down,
    name: '20261017_022820_migracion_entrevistas',
  },
  {
    up: migration_20261018_195921_cinevision_arriba.up,
    down: migration_20261018_195921_cinevision_arriba.down,
    name: '20261018_195921_cinevision_arriba',
  },
  {
    up: migration_20261101_224027_rol_sin_default_en_base.up,
    down: migration_20261101_224027_rol_sin_default_en_base.down,
    name: '20261101_224027_rol_sin_default_en_base',
  },
  {
    up: migration_20261103_040908_transcripcion_entrevistas.up,
    down: migration_20261103_040908_transcripcion_entrevistas.down,
    name: '20261103_040908_transcripcion_entrevistas',
  },
  {
    up: migration_20261103_062502_tarea_transcribir.up,
    down: migration_20261103_062502_tarea_transcribir.down,
    name: '20261103_062502_tarea_transcribir',
  },
  {
    up: migration_20261105_041908_publicidad_abajo.up,
    down: migration_20261105_041908_publicidad_abajo.down,
    name: '20261105_041908_publicidad_abajo',
  },
  {
    up: migration_20261105_161554_entrevista_en_nota.up,
    down: migration_20261105_161554_entrevista_en_nota.down,
    name: '20261105_161554_entrevista_en_nota',
  },
  {
    up: migration_20261105_193024_formatos_final_nota.up,
    down: migration_20261105_193024_formatos_final_nota.down,
    name: '20261105_193024_formatos_final_nota',
  },
  {
    up: migration_20261105_193519_publicidad_medio_nota.up,
    down: migration_20261105_193519_publicidad_medio_nota.down,
    name: '20261105_193519_publicidad_medio_nota',
  },
  {
    up: migration_20261105_205736_publicidad_costado_nota.up,
    down: migration_20261105_205736_publicidad_costado_nota.down,
    name: '20261105_205736_publicidad_costado_nota',
  },
  {
    up: migration_20261106_233941_publicidad_costado_entrevista.up,
    down: migration_20261106_233941_publicidad_costado_entrevista.down,
    name: '20261106_233941_publicidad_costado_entrevista',
  },
  {
    up: migration_20261108_021634_tu_musica.up,
    down: migration_20261108_021634_tu_musica.down,
    name: '20261108_021634_tu_musica',
  },
  {
    up: migration_20261202_205932_pelicula_destacada_cinevision.up,
    down: migration_20261202_205932_pelicula_destacada_cinevision.down,
    name: '20261202_205932_pelicula_destacada_cinevision',
  },
  {
    up: migration_20261202_221812_avisos_vistos.up,
    down: migration_20261202_221812_avisos_vistos.down,
    name: '20261202_221812_avisos_vistos',
  },
  {
    up: migration_20261202_232557_anuncios_clics_hora.up,
    down: migration_20261202_232557_anuncios_clics_hora.down,
    name: '20261202_232557_anuncios_clics_hora',
  },
  {
    up: migration_20261203_013346_funciones_borrador.up,
    down: migration_20261203_013346_funciones_borrador.down,
    name: '20261203_013346_funciones_borrador',
  },
  {
    up: migration_20261203_125052_entradas_roles.up,
    down: migration_20261203_125052_entradas_roles.down,
    name: '20261203_125052_entradas_roles',
  },
  {
    up: migration_20261203_130219_entradas_salas.up,
    down: migration_20261203_130219_entradas_salas.down,
    name: '20261203_130219_entradas_salas',
  },
  {
    up: migration_20261203_132132_entradas_precios.up,
    down: migration_20261203_132132_entradas_precios.down,
    name: '20261203_132132_entradas_precios',
  },
  {
    up: migration_20261203_133800_entradas_reservas.up,
    down: migration_20261203_133800_entradas_reservas.down,
    name: '20261203_133800_entradas_reservas',
  },
  {
    up: migration_20261203_171923_entradas_ordenes.up,
    down: migration_20261203_171923_entradas_ordenes.down,
    name: '20261203_171923_entradas_ordenes',
  },
  {
    up: migration_20261203_193126_entradas_emitidas.up,
    down: migration_20261203_193126_entradas_emitidas.down,
    name: '20261203_193126_entradas_emitidas',
  },
  {
    up: migration_20261203_214818_cine_unico.up,
    down: migration_20261203_214818_cine_unico.down,
    name: '20261203_214818_cine_unico',
  },
  {
    up: migration_20261204_014625_historial_avisos.up,
    down: migration_20261204_014625_historial_avisos.down,
    name: '20261204_014625_historial_avisos',
  },
  {
    up: migration_20261204_170436_precio_en_tipo.up,
    down: migration_20261204_170436_precio_en_tipo.down,
    name: '20261204_170436_precio_en_tipo',
  },
  {
    up: migration_20261211_042457_entrevista_publicada_en.up,
    down: migration_20261211_042457_entrevista_publicada_en.down,
    name: '20261211_042457_entrevista_publicada_en',
  },
  {
    up: migration_20261213_061500_programa_logo.up,
    down: migration_20261213_061500_programa_logo.down,
    name: '20261213_061500_programa_logo',
  },
  {
    up: migration_20261214_053006_publicidad_titulo_entrevista.up,
    down: migration_20261214_053006_publicidad_titulo_entrevista.down,
    name: '20261214_053006_publicidad_titulo_entrevista',
  },
  {
    up: migration_20261217_061000_institucional_rediseno.up,
    down: migration_20261217_061000_institucional_rediseno.down,
    name: '20261217_061000_institucional_rediseno',
  },
  {
    up: migration_20261219_172000_redes_spotify.up,
    down: migration_20261219_172000_redes_spotify.down,
    name: '20261219_172000_redes_spotify',
  },
  {
    up: migration_20261219_180000_entrevistas_plataformas.up,
    down: migration_20261219_180000_entrevistas_plataformas.down,
    name: '20261219_180000_entrevistas_plataformas',
  },
  {
    up: migration_20261221_030000_otras_secciones.up,
    down: migration_20261221_030000_otras_secciones.down,
    name: '20261221_030000_otras_secciones',
  },
  {
    up: migration_20261221_230140_conversacion_notas.up,
    down: migration_20261221_230140_conversacion_notas.down,
    name: '20261221_230140_conversacion_notas',
  },
  {
    up: migration_20261222_020000_titulo_entrevistas.up,
    down: migration_20261222_020000_titulo_entrevistas.down,
    name: '20261222_020000_titulo_entrevistas',
  },
  {
    up: migration_20261222_030000_sin_candidata.up,
    down: migration_20261222_030000_sin_candidata.down,
    name: '20261222_030000_sin_candidata',
  },
  {
    up: migration_20261222_040000_estreno_automatico.up,
    down: migration_20261222_040000_estreno_automatico.down,
    name: '20261222_040000_estreno_automatico',
  },
  {
    up: migration_20261223_010000_etiqueta_estreno.up,
    down: migration_20261223_010000_etiqueta_estreno.down,
    name: '20261223_010000_etiqueta_estreno',
  },
  {
    up: migration_20261223_020000_ultima_funcion.up,
    down: migration_20261223_020000_ultima_funcion.down,
    name: '20261223_020000_ultima_funcion',
  },
  {
    up: migration_20261223_030000_sin_etiqueta_por_defecto.up,
    down: migration_20261223_030000_sin_etiqueta_por_defecto.down,
    name: '20261223_030000_sin_etiqueta_por_defecto',
  },
  {
    up: migration_20261223_040000_destacadas_cinevision.up,
    down: migration_20261223_040000_destacadas_cinevision.down,
    name: '20261223_040000_destacadas_cinevision',
  },
  {
    up: migration_20261223_050000_boleteria.up,
    down: migration_20261223_050000_boleteria.down,
    name: '20261223_050000_boleteria',
  },
]
