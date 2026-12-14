#!/usr/bin/env python3
"""Append visible header waves to the verified 2.12 sources without changing access."""
import argparse
import hashlib
import json
from pathlib import Path
import re


APPROVED_39 = {
    'waves39.css': '1a4cbacd1d5eb675415cf1373cb14ffc1edd1bf2c8b5879aa697450973c63743',
    'waves39.js': '1884f166926b1a57f1bbca8e1164526e9c4711ae3d9c9b8274a705453174a838',
    'login39.css': 'be97345fa165bee8892b5e8194e9eb65adafe414c3ff68e2038c073a8f694947',
    'access20.js': 'a467713c5a48cfcb3f46fa33e3a002ed504c5ffc768a67cc58d2b18658bc1a42',
}
APPROVED_BASE_COMMIT = 'd64faa88d7067e3083238fdf49502adf1e65bd77'
APPROVED_BASE_RUN = '49067224465'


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
    for name, digest in APPROVED_39.items():
        require((www / name).is_file() and not (www / name).is_symlink() and sha(www / name) == digest,
                'The approved 2.12 access/header asset differs: ' + name)
    old_report = json.loads((project / 'family39-report.json').read_text())
    require(old_report.get('version') == '2.12.0' and old_report.get('version_code') == 320,
            'The independently verified 2.12 baseline is required')
    additions = {}
    for name in ('waves40.css', 'waves40.js'):
        source = assets / name
        require(source.is_file() and not source.is_symlink(), 'Required wave asset must be a plain source file: ' + name)
        require(not (www / name).exists(), 'A release40 wave asset is already present: ' + name)
        additions['app/src/main/assets/www/' + name] = source.read_bytes()
    require(not (project / 'family40-report.json').exists(), 'The release40 report is already present')

    # Compute all replacements before changing files. Only the two identity markers
    # in MainActivity and the documented build/version fields may differ.
    changes = {}
    app_relative = 'app/src/main/assets/www/app.js'
    old_app = (project / app_relative).read_text()
    app = replace_once(old_app, "const BUILD='2.12';", "const BUILD='2.13';", 'application BUILD')
    changes[app_relative] = app
    native_relative = 'app/src/main/java/com/ritmocasa/appdemo/MainActivity.java'
    native = (project / native_relative).read_text()
    native = replace_once(native, 'AppSchoolingAndroid/2.12', 'AppSchoolingAndroid/2.13', 'Android user agent')
    native = replace_once(native, 'index.html?build=39', 'index.html?build=40', 'offline build query')
    changes[native_relative] = native
    gradle = (project / 'app/build.gradle').read_text()
    gradle, count = re.subn(r'\bversionCode\s+320\b', 'versionCode 330', gradle)
    require(count == 1, 'Expected the approved versionCode 320')
    changes['app/build.gradle'] = replace_once(gradle, "versionName '2.12.0'", "versionName '2.13.0'", 'Gradle version name')
    changes['settings.gradle'] = replace_once((project / 'settings.gradle').read_text(), 'AppSchooling_Manzanin_2_12', 'AppSchooling_Manzanin_2_13', 'project name')

    html = (www / 'index.html').read_text()
    require('data-source="waves40.css"' not in html and 'data-source="waves40.js"' not in html,
            'Release40 is already integrated')
    for name, tag in (('waves39.css', 'style'), ('login39.css', 'style'), ('waves39.js', 'script'), ('access20.js', 'script')):
        require(inline_body(html, name, tag).group(1).strip() == (www / name).read_text().strip(),
                'An approved 2.12 inline module differs: ' + name)
    embedded_app = inline_body(html, 'app.js', 'script')
    require(embedded_app.group(1).strip() == old_app.strip(), 'The approved application module differs in index.html')
    html = html[:embedded_app.start(1)] + '\n' + app + '\n' + html[embedded_app.end(1):]
    require(html.count('</head>') == 1 and html.count('</body>') == 1, 'Unexpected integrated document structure')
    css = additions['app/src/main/assets/www/waves40.css'].decode('utf-8')
    script = additions['app/src/main/assets/www/waves40.js'].decode('utf-8')
    require('SchoolWave40' in script and 'school40-' in css, 'Expected the release40 wave API and scoped stylesheet')
    html = html.replace('</head>', '<style data-source="waves40.css">\n' + css + '\n</style>\n</head>', 1)
    html = html.replace('</body>', '<script data-source="waves40.js">\n' + script + '\n</script>\n</body>', 1)
    require(html.index('data-source="waves40.css"') > html.index('data-source="login39.css"'), 'New waves must follow the approved login stylesheet')
    require(html.index('data-source="waves40.js"') > html.index('data-source="waves39.js"'), 'New wave controller must follow the approved 2.12 controller')
    changes['app/src/main/assets/www/index.html'] = html
    changes['ABRIR_ESTA_VERSION_PRIMERO.txt'] = (
        'COLEGIO VIRTUAL DE CHILE 2.13.0\n'
        'Abrir AppSchooling_AndroidStudio_2_13.\n'
        'Las cabeceras muestran ondas claras con movimiento lento y visible. Se conservan el acceso, '
        'la distribución de las credenciales, las tipografías, la ayuda, las estrategias, los avisos por nivel, '
        'los datos y todos los recursos aprobados de la versión 2.12.\n'
        'Respaldo completo: AppSchooling_AndroidStudio_2.13_Respaldo_Completo.zip.\n'
    )
    for relative, body in changes.items():
        (project / relative).write_text(body)
    for relative, body in additions.items():
        (project / relative).write_bytes(body)
    immutable = {relative: digest for relative, digest in before.items() if relative not in changes}
    for relative, digest in immutable.items():
        require((project / relative).is_file() and sha(project / relative) == digest,
                'An unrelated approved 2.12 file changed: ' + relative)
    after = {f.relative_to(project).as_posix() for f in project.rglob('*') if f.is_file()}
    require(after == set(before) | set(additions), 'Unexpected source file was added or removed')
    report = {
        'version': '2.13.0', 'version_code': 330,
        'theme_file': 'waves40.css', 'theme_sha256': sha(www / 'waves40.css'),
        'wave_module_sha256': sha(www / 'waves40.js'),
        'scope': 'visible slow header waves only; release metadata',
        'reference': 'user-provided visual reference; no video or new media embedded',
        'privacy_version': '2026-12-08.3', 'approved_base_version': '2.12.0',
        'approved_base_commit': APPROVED_BASE_COMMIT, 'approved_base_run_id': APPROVED_BASE_RUN,
        'approved_39_asset_sha256': APPROVED_39,
        'baseline_immutable_file_count': len(immutable),
        'baseline_immutable_sha256': hashlib.sha256(json.dumps(immutable, sort_keys=True, separators=(',', ':')).encode()).hexdigest(),
        'only_documented_version_and_header_integration_files_changed': True,
        'access_module_replaced': False, 'login_layout_unchanged': True,
        'help_fonts_study_and_notice_data_preserved': True,
        'native_data_paths_unchanged': True, 'all_approved_media_and_content_preserved': True,
    }
    (project / 'family40-report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report))


if __name__ == '__main__':
    main()
