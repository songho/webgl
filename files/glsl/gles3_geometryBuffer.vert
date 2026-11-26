#version 300 es

///////////////////////////////////////////////////////////////////////////////
// gles3_geometryBuffer.vert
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

// vertex attributes
layout(location=0) in vec3 vertexPosition;
layout(location=1) in vec3 vertexNormal;
layout(location=2) in vec2 vertexTexCoord0;

// uniforms
uniform mat4 matrixNormal;              // normal vector transform matrix
uniform mat4 matrixModelView;           // model-view matrix
uniform mat4 matrixModelViewProjection; // model-view-projection matrix

// varying variables
out vec3 esPosition;                    // vertex position in eye space
out vec3 esNormal;                      // normal vector in eye space
out vec2 texCoord0;                     // texture coords

void main()
{
    // transform vertex position to clip space
    gl_Position = matrixModelViewProjection * vec4(vertexPosition, 1.0);

    // transform position vector from object space to eye space
    esPosition = vec3(matrixModelView * vec4(vertexPosition, 1.0));

    // transform normal vector from object space to eye space
    esNormal = vec3(matrixNormal * vec4(vertexNormal, 1.0));

    // pass texture coord
    texCoord0 = vertexTexCoord0;
}
