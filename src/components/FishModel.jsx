import { useEffect, useState, useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import * as THREE from 'three'

import fishObjUrl from '../assets/models/fish/fish.obj?url'
import fishMtlUrl from '../assets/models/fish/fish.mtl?url'

// Target length after scaling — tune this to taste relative to your BOUNDS
const TARGET_LENGTH = 20.0

export default function FishModel(props) {
  const materials = useLoader(MTLLoader, fishMtlUrl)
  const obj = useLoader(OBJLoader, fishObjUrl, (loader) => {
    materials.preload()
    loader.setMaterials(materials)
  })

  const prepared = useMemo(() => {
    const clone = obj.clone()

    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())

    // Recenter: shift all geometry so the bounding-box center sits at local
    // origin. Without this, lookAt-driven rotation swings the fish around
    // a point far outside its own body instead of turning in place.
    clone.traverse((child) => {
      if (child.isMesh) {
        child.geometry = child.geometry.clone()
        child.geometry.translate(-center.x, -center.y, -center.z)
      }
    })

    // Scale so the fish's length (its longest axis, Z here) matches
    // TARGET_LENGTH, regardless of whatever units the original model used.
    const scaleFactor = TARGET_LENGTH / size.z
    clone.scale.setScalar(scaleFactor)

    return clone
  }, [obj])

  return <primitive object={prepared} {...props} />
}