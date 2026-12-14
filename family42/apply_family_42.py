#!/usr/bin/env python3
"""Add verified child-course/modality notice routing to the approved 2.13 source."""
import argparse
import hashlib
import json
from pathlib import Path
import re


APPROVED_BASE_COMMIT = '759d383fb87dac051468160e85cea20ef93aa18e'
APPROVED_BASE_RUN = '49204195650'
NATIVE_ROOT = 'app/src/main/java/com/ritmocasa/appdemo/'
NATIVE_FILES = (
    'SchoolStudents.java', 'SchoolAccess.java', 'NoticeRecord.java',
    'NoticeTopicPlan.java', 'NoticeRuntime.java', 'NoticeStore.java',
)
APPROVED_FRONTEND = {
    'waves39.css': '1a4cbacd1d5eb675415cf1373cb14ffc1edd1bf2c8b5879aa697450973c63743',
    'waves39.js': '1884f166926b1a57f1bbca8e1164526e9c4711ae3d9c9b8274a705453174a838',
    'login39.css': 'be97345fa165bee8892b5e8194e9eb65adafe414c3ff68e2038c073a8f694947',
    'access20.js': 'a467713c5a48cfcb3f46fa33e3a002ed504c5ffc768a67cc58d2b18658bc1a42',
    'waves40.css': '483cd550b998c3a53af790b28bfbd7dae4a86fbfa83455afc711296581bf1c51',
    'waves40.js': 'b6334f009f5bae62988fd30a884a84ae3db2f80f9a156d670bbd31e092c2372b',
}
APPROVED_NATIVE = {
    'SchoolAccess.java': 'abc49d9e6c9e9104a9e7b343506cebd8fd617534e737bf3c664765382eb1a634',
    'NoticeRecord.java': 'a48831bfd403136b368dd98d70f72e55756dccedaec85aa06f91b1275f6cd942',
    'NoticeTopicPlan.java': '00e14f905e37ad36e0cc1916d7b69e8b4759fc56baf3bcda5d7abd15d8cbc3d3',
    'NoticeRuntime.java': '7398e177eb199a83a0e1e76f5c6894dcebb2e58ab7612373cc6deadb363d3490',
    'NoticeStore.java': '5d11c86b37d0dd0c02f2ddb5ead11f8b66911cb514c968565c2d4abb5360f6b9',
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def replace_once(body, old, new, label):
    require(body.count(old) == 1, 'Unexpected approved base content: ' + label)
    return body.replace(old, new, 1)


def inline_body(html, name, tag):
    pattern = r'<' + tag + r'\b[^>]*data-source="' + re.escape(name) + r'"[^>]*>([\s\S]*?)</' + tag + '>'
    matches = list(re.finditer(pattern, html))
    require(len(matches) == 1, 'Expected one approved inline module: ' + name)
    return matches[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', type=Path, required=True)
    parser.add_argument('--assets', type=Path, required=True)
    args = parser.parse_args()
    project, assets = args.project.resolve(), args.assets.resolve()
    www = project / 'app/src/main/assets/www'
    require(www.is_dir(), 'Prepared Android frontend is missing')
    before = {f.relative_to(project).as_posix(): sha(f) for f in project.rglob('*') if f.is_file()}
    require(not (project / 'family42-report.json').exists(), 'The release42 report is already present')
    require(not (project / NATIVE_ROOT / 'SchoolStudents.java').exists(), 'Student routing is already present')
    old_report = json.loads((project / 'family40-report.json').read_text())
    require(old_report.get('version') == '2.13.0' and old_report.get('version_code') == 330,
            'The independently verified 2.13 baseline is required')
    for name, digest in APPROVED_FRONTEND.items():
        require((www / name).is_file() and not (www / name).is_symlink() and sha(www / name) == digest,
                'An approved 2.13 access/header asset differs: ' + name)
    for name, digest in APPROVED_NATIVE.items():
        source = project / NATIVE_ROOT / name
        require(source.is_file() and not source.is_symlink() and sha(source) == digest,
                'The approved native baseline differs: ' + name)

    # Construct all mutations first. No frontend module, stylesheet, native class,
    # or media file outside the explicit routing/version set may change.
    changes = {}
    native_payload = assets / 'native'
    require(native_payload.is_dir() and not native_payload.is_symlink(), 'Native routing payload is missing')
    require({p.name for p in native_payload.iterdir()} == set(NATIVE_FILES), 'Unexpected native routing payload inventory')
    for name in NATIVE_FILES:
        source = native_payload / name
        require(source.is_file() and not source.is_symlink(), 'Native payload must be a plain source file: ' + name)
        body = source.read_text()
        require(re.search(r'^package com\.ritmocasa\.appdemo;', body, re.MULTILINE), 'Unexpected native package: ' + name)
        changes[NATIVE_ROOT + name] = body
    app_relative = 'app/src/main/assets/www/app.js'
    old_app = (project / app_relative).read_text()
    app = replace_once(old_app, "const BUILD='2.13';", "const BUILD='2.14';", 'application BUILD')
    changes[app_relative] = app
    activity_relative = NATIVE_ROOT + 'MainActivity.java'
    activity = (project / activity_relative).read_text()
    activity = replace_once(activity, 'AppSchoolingAndroid/2.13', 'AppSchoolingAndroid/2.14', 'Android user agent')
    changes[activity_relative] = replace_once(activity, 'index.html?build=40', 'index.html?build=42', 'offline build query')
    gradle = (project / 'app/build.gradle').read_text()
    gradle, count = re.subn(r'\bversionCode\s+330\b', 'versionCode 340', gradle)
    require(count == 1, 'Expected the approved versionCode 330')
    changes['app/build.gradle'] = replace_once(gradle, "versionName '2.13.0'", "versionName '2.14.0'", 'Gradle version name')
    changes['settings.gradle'] = replace_once((project / 'settings.gradle').read_text(), 'AppSchooling_Manzanin_2_13', 'AppSchooling_Manzanin_2_14', 'project name')

    html = (www / 'index.html').read_text()
    for name in APPROVED_FRONTEND:
        tag = 'style' if name.endswith('.css') else 'script'
        require(inline_body(html, name, tag).group(1).strip() == (www / name).read_text().strip(),
                'An approved 2.13 inline module differs: ' + name)
    embedded_app = inline_body(html, 'app.js', 'script')
    require(embedded_app.group(1).strip() == old_app.strip(), 'The approved application module differs in index.html')
    updated_html = html[:embedded_app.start(1)] + embedded_app.group(1).replace("const BUILD='2.13';", "const BUILD='2.14';", 1) + html[embedded_app.end(1):]
    require(updated_html.replace("const BUILD='2.14';", "const BUILD='2.13';", 1) == html,
            'The integrated frontend changed beyond its BUILD marker')
    changes['app/src/main/assets/www/index.html'] = updated_html
    changes['ABRIR_ESTA_VERSION_PRIMERO.txt'] = (
        'COLEGIO VIRTUAL DE CHILE 2.14.0\n'
        'Abrir AppSchooling_AndroidStudio_2_14.\n'
        'Los avisos pueden dirigirse por curso y modalidad de cada estudiante, respetando la relación '
        'entre ambos datos. Se conservan el acceso, la distribución de las credenciales, las ondas, '
        'las tipografías, la ayuda, las estrategias y todos los recursos aprobados de la versión 2.13.\n'
        'Respaldo completo: AppSchooling_AndroidStudio_2.14_Respaldo_Completo.zip.\n'
    )
    for relative, body in changes.items():
        (project / relative).write_text(body)
    immutable = {relative: digest for relative, digest in before.items() if relative not in changes}
    for relative, digest in immutable.items():
        require((project / relative).is_file() and sha(project / relative) == digest,
                'An unrelated approved 2.13 file changed: ' + relative)
    after = {f.relative_to(project).as_posix() for f in project.rglob('*') if f.is_file()}
    require(after == set(before) | {NATIVE_ROOT + 'SchoolStudents.java'}, 'Unexpected source file was added or removed')
    report = {
        'version': '2.14.0', 'version_code': 340,
        'scope': 'student course/modality notice targeting; release metadata',
        'privacy_version': '2026-12-08.3', 'approved_base_version': '2.13.0',
        'approved_base_commit': APPROVED_BASE_COMMIT, 'approved_base_run_id': APPROVED_BASE_RUN,
        'theme_file': 'waves40.css', 'theme_sha256': sha(www / 'waves40.css'),
        'wave_module_sha256': sha(www / 'waves40.js'),
        'approved_frontend_sha256': APPROVED_FRONTEND,
        'native_routing_source_sha256': {name: sha(project / NATIVE_ROOT / name) for name in NATIVE_FILES},
        'native_routing_files': list(NATIVE_FILES),
        'baseline_immutable_file_count': len(immutable),
        'baseline_immutable_sha256': hashlib.sha256(json.dumps(immutable, sort_keys=True, separators=(',', ':')).encode()).hexdigest(),
        'unrelated_native_sources_preserved': True,
        'only_documented_student_routing_and_version_files_changed': True,
        'frontend_access_module_unchanged': True, 'login_layout_unchanged': True,
        'header_waves_and_layout_unchanged': True,
        'help_fonts_study_and_notice_content_preserved': True,
        'all_approved_media_and_content_preserved': True,
        'student_claim_format': '[[levelId,modalityId],...]',
        'student_audience_format': '[levelsArray,modalitiesArray]',
        'student_notice_audience': 'students',
        'student_topic_encoding': 'avisos_grupo_v1_ + unpadded base64url UTF-8 JSON tuple',
    }
    (project / 'family42-report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
