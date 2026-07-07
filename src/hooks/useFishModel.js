import { useLoader } from '@react-three/fiber'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'
import * as THREE from 'three'
import { useMemo } from 'react'

import fishObjUrl from '../assets/models/fish/fish.obj?url'
import fishMtlUrl from '../assets/models/fish/fish.mtl?url'

const TARGET_LENGTH = 0.3

export function useFishModel() {
  const materials = useLoader(MTLLoader, fishMtlUrl)
  const obj = useLoader(OBJLoader, fishObjUrl, (loader) => {
    materials.preload()
    loader.setMaterials(materials)
  })

  // Prepare ONCE: recenter, rescale, and extract geometry + texture map
  // so every fish instance can cheaply reuse them.
  const prepared = useMemo(() => {
    const clone = obj.clone()
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())

    let geometry = null
    let map = null

    clone.traverse((child) => {
      if (child.isMesh) {
        child.geometry = child.geometry.clone()
        child.geometry.translate(-center.x, -center.y, -center.z)
        geometry = child.geometry
        if (child.material?.map) map = child.material.map
      }
    })

    const scaleFactor = TARGET_LENGTH / size.z
    geometry.scale(scaleFactor, scaleFactor, scaleFactor)

    return { geometry, map }
  }, [obj])

  return prepared
}