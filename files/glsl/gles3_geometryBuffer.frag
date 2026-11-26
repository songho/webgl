#version 300 es

///////////////////////////////////////////////////////////////////////////////
// gles3_geometryBuffer.frag
// =========================
// Multiple Render Targets (MRT)
//
// UNIFORMS:                    ATTRIBUTES:             VARYINGS:
// ============================================================================
// matrixNormal                 vertexPosition          positionVec
// matrixModelView              vertexNormal            normalVec
// matrixModelViewProjection    vertexTexCoord0         texCoord0
// map0
//
//  AUTHOR: Song Ho Ahn (song.ahn@gmail.com)
// CREATED: 2012-01-11
// UPDATED: 2026-11-24
///////////////////////////////////////////////////////////////////////////////

#ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
#else
    precision mediump float;
#endif

// uniforms
uniform sampler2D map0;         // base texture map

// input varying variables
in vec3 esPosition;             // vertex position in eye space
in vec3 esNormal;               // normal vector in eye space
in vec2 texCoord0;              // texture coords

// output
layout(location=0) out vec3 position;
layout(location=1) out vec3 normal;
layout(location=2) out vec4 color;

void main(void)
{
    // target 0: vertex position in eye space
    position = esPosition;

    // target 1: vertex normal in eye space
    normal = normalize(esNormal);

    // target 2: color in 2D screen space
    color = texture(map0, texCoord0);
}
