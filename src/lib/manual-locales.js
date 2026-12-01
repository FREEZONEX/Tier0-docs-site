export const MANUAL_EDITION_LABELS = { edge: 'Edge', cloud: 'Cloud', enterprise: 'Enterprise' };

export const MANUAL_LOCALES = {
	en: {
		lang: 'en', name: 'English', userTitle: "Tier0 User's Manual", technicalTitle: 'Tier0 Technical Guidance Manual',
		sections: ['Get Started', 'Using Tier0', 'Best Practice', 'Reference'],
		ui: { button: 'Export PDF', title: 'Export manual', label: 'Manual title', language: 'PDF language', edition: 'Tier0 edition', custom: 'Enter your own', placeholder: 'Enter a manual title', download: 'Download PDF', cancel: 'Cancel', preparing: 'Preparing PDF…', failed: 'Could not prepare the PDF. Please try again.', required: 'Enter a manual title.', fallback: 'Chapters not yet translated use English and are marked in the PDF.', toggle: 'Toggle sidebar' },
		editionTabs: MANUAL_EDITION_LABELS,
		fallback: 'This chapter is not yet available in the selected language. The English version is included below.',
		apiNote: 'API field names, examples, and source descriptions follow the bundled English OpenAPI specification.',
	},
	'zh-cn': {
		lang: 'zh-CN', name: '简体中文', userTitle: 'Tier0 用户手册', technicalTitle: 'Tier0 技术指导手册',
		sections: ['快速开始', '使用 Tier0', '最佳实践', '参考资料'],
		ui: { button: '导出 PDF', title: '导出手册', label: '手册名称', language: 'PDF 语言', edition: 'Tier0 版本', custom: '自定义名称', placeholder: '输入手册名称', download: '下载 PDF', cancel: '取消', preparing: '正在生成 PDF…', failed: 'PDF 生成失败，请重试。', required: '请输入手册名称。', fallback: '尚未翻译的章节将使用英文，并在 PDF 中注明。', toggle: '切换侧栏' },
		editionTabs: MANUAL_EDITION_LABELS,
		fallback: '本章尚无所选语言的译文，以下内容使用英文。',
		apiNote: 'API 字段名、示例及说明来自随附的中文 OpenAPI 规范。',
	},
	ja: {
		lang: 'ja', name: '日本語', userTitle: 'Tier0 ユーザーマニュアル', technicalTitle: 'Tier0 技術ガイド',
		sections: ['はじめに', 'Tier0 の使い方', 'ベストプラクティス', 'リファレンス'],
		ui: { button: 'PDF を出力', title: 'マニュアルを出力', label: 'マニュアル名', language: 'PDF の言語', edition: 'Tier0 エディション', custom: '自分で入力', placeholder: 'マニュアル名を入力', download: 'PDF をダウンロード', cancel: 'キャンセル', preparing: 'PDF を準備中…', failed: 'PDF を準備できませんでした。もう一度お試しください。', required: 'マニュアル名を入力してください。', fallback: '未翻訳の章は英語で掲載し、PDF 内にその旨を表示します。', toggle: 'サイドバーの表示を切り替える' },
		editionTabs: MANUAL_EDITION_LABELS,
		fallback: 'この章は選択した言語に未翻訳のため、以下に英語版を掲載します。',
		apiNote: 'API のフィールド名、例、元の説明は、同梱の英語版 OpenAPI 仕様に従います。',
	},
	es: {
		lang: 'es', name: 'Español', userTitle: 'Manual de usuario de Tier0', technicalTitle: 'Guía técnica de Tier0',
		sections: ['Primeros pasos', 'Uso de Tier0', 'Buenas prácticas', 'Referencia'],
		ui: { button: 'Exportar PDF', title: 'Exportar manual', label: 'Título del manual', language: 'Idioma del PDF', edition: 'Edición de Tier0', custom: 'Escribir otro', placeholder: 'Escribe un título', download: 'Descargar PDF', cancel: 'Cancelar', preparing: 'Preparando PDF…', failed: 'No se pudo preparar el PDF. Inténtalo de nuevo.', required: 'Escribe un título para el manual.', fallback: 'Los capítulos aún no traducidos se incluyen en inglés y se indican en el PDF.', toggle: 'Mostrar u ocultar la barra lateral' },
		editionTabs: MANUAL_EDITION_LABELS,
		fallback: 'Este capítulo aún no está disponible en el idioma seleccionado. Se incluye la versión en inglés a continuación.',
		apiNote: 'Los nombres de campos, ejemplos y descripciones de origen de la API siguen la especificación OpenAPI en inglés incluida.',
	},
	ko: {
		lang: 'ko', name: '한국어', userTitle: 'Tier0 사용자 설명서', technicalTitle: 'Tier0 기술 가이드',
		sections: ['시작하기', 'Tier0 사용', '베스트 프랙티스', '참조'],
		ui: { button: 'PDF 내보내기', title: '설명서 내보내기', label: '설명서 이름', language: 'PDF 언어', edition: 'Tier0 에디션', custom: '직접 입력', placeholder: '설명서 이름 입력', download: 'PDF 다운로드', cancel: '취소', preparing: 'PDF 준비 중…', failed: 'PDF를 준비하지 못했습니다. 다시 시도하세요.', required: '설명서 이름을 입력하세요.', fallback: '아직 번역되지 않은 장은 영어로 포함되며 PDF에 표시됩니다.', toggle: '사이드바 표시 전환' },
		editionTabs: MANUAL_EDITION_LABELS,
		fallback: '이 장은 아직 선택한 언어로 번역되지 않아 아래에 영어 버전을 포함합니다.',
		apiNote: 'API 필드 이름, 예제 및 원본 설명은 포함된 영어 OpenAPI 명세를 따릅니다.',
	},
};

export const MANUAL_EDITIONS = ['cloud', 'enterprise', 'edge'];

export const MANUAL_DOCUMENTS = [
	['Get Started', 'get-started/choosing-the-best-product'],
	['Get Started', 'get-started/installation'],
	['Get Started', 'get-started/user-journey'],
	['Using Tier0', 'using-tier0/building-apps'],
	['Using Tier0', 'using-tier0/preparing-data-foundation'],
	['Using Tier0', 'using-tier0/using-apps-locally'],
	['Using Tier0', 'using-tier0/building-digital-twins'],
	['Using Tier0', 'using-tier0/manage-data-from-center-to-edge'],
	['Using Tier0', 'using-tier0/working-with-factory-data'],
	['Using Tier0', 'using-tier0/operating-on-tier0-with-agents'],
	['Best Practice', 'best-practice/permissions'],
	['Best Practice', 'reference/user-management'],
	['Best Practice', 'best-practice/connecting-industrial-protocols'],
	['Best Practice', 'best-practice/security-and-resilience'],
	['Reference', 'reference/api-reference'],
	['Reference', 'reference/embedded-builder-skills'],
	['Reference', 'reference/tier0-cloud-security-overview'],
	['Reference', 'reference/standard-deployment-plan'],
	['Reference', 'reference/high-availability-deployment-plan'],
	['Reference', 'reference/sla-and-ha-boundaries'],
	['Reference', 'reference/standard-port-list'],
	['Reference', 'reference/operations-runbook'],
].map(([section, slug]) => ({ section, slug }));

const STRINGS = {
	'Table of Contents': ['目录', '目次', 'Índice', '목차'],
	'Appendix': ['附录', '付録', 'Apéndice', '부록'],
	'Complete OpenAPI Reference': ['完整 OpenAPI 参考', 'OpenAPI リファレンス完全版', 'Referencia completa de OpenAPI', '전체 OpenAPI 레퍼런스'],
	'OpenAPI Reference Appendix': ['OpenAPI 参考附录', 'OpenAPI リファレンス付録', 'Apéndice de referencia de OpenAPI', 'OpenAPI 레퍼런스 부록'],
	'Operations': ['操作', '操作', 'Operaciones', '작업'],
	'Schemas': ['架构', 'スキーマ', 'Esquemas', '스키마'],
	'Request parameters': ['请求参数', 'リクエストパラメーター', 'Parámetros de solicitud', '요청 매개변수'],
	'Request body': ['请求体', 'リクエストボディ', 'Cuerpo de la solicitud', '요청 본문'],
	'Responses': ['响应', 'レスポンス', 'Respuestas', '응답'],
	'Response status codes': ['响应状态码', 'レスポンスステータスコード', 'Códigos de estado de respuesta', '응답 상태 코드'],
	'Success response example': ['成功响应示例', '成功レスポンスの例', 'Ejemplo de respuesta correcta', '성공 응답 예제'],
	'Success response fields': ['成功响应字段', '成功レスポンスのフィールド', 'Campos de la respuesta correcta', '성공 응답 필드'],
	'Response status meanings': ['响应状态含义', 'レスポンスステータスの意味', 'Significado de los estados de respuesta', '응답 상태 의미'],
	'Name': ['名称', '名前', 'Nombre', '이름'],
	'Location': ['位置', '場所', 'Ubicación', '위치'],
	'Type': ['类型', '型', 'Tipo', '유형'],
	'Required': ['必填', '必須', 'Obligatorio', '필수'],
	'Description': ['描述', '説明', 'Descripción', '설명'],
	'Field': ['字段', 'フィールド', 'Campo', '필드'],
	'Status': ['状态', 'ステータス', 'Estado', '상태'],
	'Meaning': ['含义', '意味', 'Significado', '의미'],
	'Media type': ['媒体类型', 'メディアタイプ', 'Tipo de medio', '미디어 유형'],
	'Yes': ['是', 'はい', 'Sí', '예'],
	'No': ['否', 'いいえ', 'No', '아니요'],
	'Tab': ['标签页', 'タブ', 'Pestaña', '탭'],
	'Not specified in OpenAPI': ['OpenAPI 未指定', 'OpenAPI に記載なし', 'No especificado en OpenAPI', 'OpenAPI에 명시되지 않음'],
	'This request body has no declared object fields in OpenAPI.': ['OpenAPI 未声明此请求体的对象字段。', 'OpenAPI では、このリクエストボディのオブジェクトフィールドが宣言されていません。', 'Este cuerpo de solicitud no tiene campos de objeto declarados en OpenAPI.', 'OpenAPI에 이 요청 본문의 객체 필드가 선언되어 있지 않습니다.'],
	'See the referenced schema in the Schemas section.': ['请参阅架构章节中的引用架构。', 'スキーマの章で参照先のスキーマを確認してください。', 'Consulta el esquema referenciado en la sección Esquemas.', '스키마 절에서 참조된 스키마를 확인하세요.'],
	'UNS': ['UNS', 'UNS', 'UNS', 'UNS'],
	'Assets': ['文件资源', 'ファイルリソース', 'Archivos', '파일 리소스'],
	'Authentication': ['身份认证', '認証', 'Autenticación', '인증'],
	'Flow': ['Flow', 'Flow', 'Flow', 'Flow'],
	'Platform and Projects': ['平台与项目', 'プラットフォームとプロジェクト', 'Plataforma y proyectos', '플랫폼 및 프로젝트'],
	'MQTT Authentication': ['MQTT 身份认证', 'MQTT 認証', 'Autenticación MQTT', 'MQTT 인증'],
	'Read, write, and manage Unified Namespace data.': ['读取、写入和管理统一命名空间数据。', 'Unified Namespace のデータの読み取り、書き込み、管理。', 'Leer, escribir y gestionar datos de Unified Namespace.', 'Unified Namespace 데이터 읽기, 쓰기 및 관리.'],
	'Upload, download, and manage stored files.': ['上传、下载和管理存储文件。', '保存されたファイルのアップロード、ダウンロード、管理。', 'Subir, descargar y gestionar archivos almacenados.', '저장된 파일 업로드, 다운로드 및 관리.'],
	'Verify the current OpenAPI identity and permissions.': ['验证当前 OpenAPI 身份与权限。', '現在の OpenAPI の ID と権限の確認。', 'Verificar la identidad y los permisos actuales de OpenAPI.', '현재 OpenAPI ID 및 권한 확인.'],
	'Read platform information and manage projects.': ['读取平台信息并管理项目。', 'プラットフォーム情報の読み取りとプロジェクトの管理。', 'Leer información de la plataforma y gestionar proyectos.', '플랫폼 정보 읽기 및 프로젝트 관리.'],
	'Create and remove MQTT credentials.': ['创建和删除 MQTT 凭据。', 'MQTT 認証情報の作成と削除。', 'Crear y eliminar credenciales MQTT.', 'MQTT 자격 증명 생성 및 삭제.'],
};

export function manualText(locale, text) {
	if (locale === 'en') return text;
	const index = ['zh-cn', 'ja', 'es', 'ko'].indexOf(locale);
	if (index < 0 || !STRINGS[text]?.[index]) throw new Error(`Missing manual translation: ${locale}: ${text}`);
	return STRINGS[text][index];
}
