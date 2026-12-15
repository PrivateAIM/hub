<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { AJunctionAssignments, PERMISSION_CLIENT_JUNCTION } from '@authup/client-web-components';
import type { Permission } from '@authup/core-kit';
import type { PropType } from 'vue';
import { defineNuxtComponent } from '#app';

export default defineNuxtComponent({
    components: { AJunctionAssignments },
    props: {
        entity: {
            type: Object as PropType<Permission>,
            required: true,
        },
    },
    setup() {
        return { definition: PERMISSION_CLIENT_JUNCTION };
    },
});
</script>
<template>
    <AJunctionAssignments
        :entity="entity"
        :definition="definition"
    />
</template>
