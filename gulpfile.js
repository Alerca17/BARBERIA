import path from 'path'
import fs from 'fs'
import { glob } from 'glob'
import { src, dest, watch, parallel } from 'gulp'
import * as dartSass from 'sass'
import gulpSass from 'gulp-sass'
import terser from 'gulp-terser'
import sharp from 'sharp'

const sass = gulpSass(dartSass)

const paths = {
    scss: 'src/scss/**/*.scss',
    js: 'src/js/**/*.js',
    imagenes: 'src/img/**/*'
}

export function css(done) {
    src(paths.scss, { sourcemaps: true })
        .pipe(sass({ outputStyle: 'compressed' }).on('error', sass.logError))
        .pipe(dest('./public/build/css', { sourcemaps: '.' }))
    done()
}

export function js(done) {
    src(paths.js)
        .pipe(terser())
        .pipe(dest('./public/build/js'))
    done()
}

export async function imagenes(done) {
    const srcDir = './src/img'
    const buildDir = './public/build/img'
    const images = await glob('./src/img/**/*')

    images.forEach(file => {
        const relativePath = path.relative(srcDir, path.dirname(file))
        const outputSubDir = path.join(buildDir, relativePath)
        procesarImagenes(file, outputSubDir)
    })
    done()
}

function procesarImagenes(file, outputSubDir) {
    if (!fs.existsSync(outputSubDir)) {
        fs.mkdirSync(outputSubDir, { recursive: true })
    }

    const baseName = path.basename(file, path.extname(file))
    const extName = path.extname(file)

    const outputFile = path.join(outputSubDir, `${baseName}${extName}`)
    const outputFileWebp = path.join(outputSubDir, `${baseName}.webp`)
    const outputFileAvif = path.join(outputSubDir, `${baseName}.avif`)

    if (extName === '.svg') {
        fs.copyFileSync(file, outputFile)
    } else {
        sharp(file).jpeg({ quality: 80 }).toFile(outputFile)
        sharp(file).webp({ quality: 80 }).toFile(outputFileWebp)
        sharp(file).avif().toFile(outputFileAvif)
    }
}

export function dev(done) {
    watch(paths.scss, css)
    watch(paths.js, js)
    watch(paths.imagenes, imagenes)
    done()
}

export const build = parallel(css, js, imagenes)
export default build
